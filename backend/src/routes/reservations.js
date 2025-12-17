import express from 'express';
import { query, getClient } from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { reservationValidation, validate } from '../middleware/validation.js';
import { calculateParkingCost } from '../services/pricingService.js';
import { broadcastReservationUpdate, broadcastSlotUpdate, sendNotification } from '../services/socketService.js';
import { parseISO, isBefore, isAfter } from 'date-fns';

const router = express.Router();

// Estimate reservation cost (before booking)
router.post('/estimate',
    authenticateToken,
    authorizeRoles('driver'),
    asyncHandler(async (req, res) => {
        const { slot_id, duration_hours } = req.body;

        if (!slot_id || !duration_hours) {
            return res.status(400).json({ error: 'slot_id and duration_hours are required' });
        }

        // Calculate start and end time
        const start_time = new Date();
        const end_time = new Date(start_time.getTime() + duration_hours * 60 * 60 * 1000);

        // Calculate cost
        const costData = await calculateParkingCost(slot_id, start_time.toISOString(), end_time.toISOString());

        res.json({
            estimated_cost: costData.estimated_cost,
            duration_hours: costData.duration_hours,
            breakdown: costData.breakdown
        });
    })
);

// Create new reservation
router.post('/',
    authenticateToken,
    authorizeRoles('driver'),
    reservationValidation,
    validate,
    asyncHandler(async (req, res) => {
        const { vehicle_id, slot_id, duration_hours } = req.body;
        const driver_id = req.user.user_id;

        // Calculate start and end time from duration
        const start_time = new Date();
        const end_time = new Date(start_time.getTime() + duration_hours * 60 * 60 * 1000);

        const client = await getClient();

        try {
            await client.query('BEGIN');

            // Check if slot is available
            const slotCheck = await client.query(
                `SELECT * FROM parking_slots WHERE slot_id = $1 AND status = 'available' FOR UPDATE`,
                [slot_id]
            );

            if (slotCheck.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(400).json({ error: 'Slot is not available' });
            }

            // Check for conflicting reservations
            const conflictCheck = await client.query(
                `SELECT * FROM reservations
         WHERE slot_id = $1
         AND status IN ('active', 'pending')
         AND (
           (start_time <= $2 AND end_time >= $2)
           OR (start_time <= $3 AND end_time >= $3)
           OR (start_time >= $2 AND end_time <= $3)
         )`,
                [slot_id, start_time, end_time]
            );

            if (conflictCheck.rows.length > 0) {
                await client.query('ROLLBACK');
                return res.status(400).json({ error: 'Slot is already reserved for this time period' });
            }

            // Verify vehicle belongs to driver
            const vehicleCheck = await client.query(
                `SELECT * FROM vehicles WHERE vehicle_id = $1 AND driver_id = $2`,
                [vehicle_id, driver_id]
            );

            if (vehicleCheck.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(400).json({ error: 'Vehicle not found or does not belong to you' });
            }

            // Calculate cost
            const costData = await calculateParkingCost(slot_id, start_time.toISOString(), end_time.toISOString());

            // Create reservation
            const reservationResult = await client.query(
                `INSERT INTO reservations (driver_id, vehicle_id, slot_id, start_time, end_time, estimated_cost, status)
         VALUES ($1, $2, $3, $4, $5, $6, 'pending')
         RETURNING *`,
                [driver_id, vehicle_id, slot_id, start_time, end_time, costData.estimated_cost]
            );

            const reservation = reservationResult.rows[0];

            // Update slot status to reserved
            const slotUpdate = await client.query(
                `UPDATE parking_slots SET status = 'reserved' WHERE slot_id = $1 RETURNING *`,
                [slot_id]
            );

            await client.query('COMMIT');

            // Broadcast updates
            broadcastSlotUpdate(slotUpdate.rows[0]);
            broadcastReservationUpdate(reservation, 'created');

            res.status(201).json({
                message: 'Reservation created successfully',
                reservation: {
                    ...reservation,
                    duration_hours: costData.duration_hours
                }
            });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    })
);

// Get active reservations for current user
router.get('/active',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const userId = req.user.user_id;
        const role = req.user.role;

        let queryText;
        let queryParams;

        if (role === 'driver') {
            queryText = `
        SELECT r.*, 
          ps.slot_number, ps.zone,
          pl.name as lot_name, pl.address as lot_address,
          v.license_plate, v.vehicle_type
        FROM reservations r
        JOIN parking_slots ps ON r.slot_id = ps.slot_id
        JOIN parking_lots pl ON ps.lot_id = pl.lot_id
        JOIN vehicles v ON r.vehicle_id = v.vehicle_id
        WHERE r.driver_id = $1
        AND r.status IN ('active', 'pending')
        AND r.end_time > NOW()
        ORDER BY r.start_time DESC
      `;
            queryParams = [userId];
        } else {
            // Manager/Admin can see all active reservations
            queryText = `
        SELECT r.*, 
          ps.slot_number, ps.zone,
          pl.name as lot_name, pl.address as lot_address,
          v.license_plate, v.vehicle_type,
          u.full_name as driver_name, u.phone_number
        FROM reservations r
        JOIN parking_slots ps ON r.slot_id = ps.slot_id
        JOIN parking_lots pl ON ps.lot_id = pl.lot_id
        JOIN vehicles v ON r.vehicle_id = v.vehicle_id
        JOIN users u ON r.driver_id = u.user_id
        WHERE r.status IN ('active', 'pending')
        AND r.end_time > NOW()
        ORDER BY r.start_time DESC
      `;
            queryParams = [];
        }

        const result = await query(queryText, queryParams);

        res.json({ reservations: result.rows });
    })
);

// Get reservation history
router.get('/history',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const userId = req.user.user_id;
        const role = req.user.role;
        const { limit = 50, offset = 0 } = req.query;

        let queryText;
        let queryParams;

        if (role === 'driver') {
            queryText = `
        SELECT r.*, 
          ps.slot_number, ps.zone,
          pl.name as lot_name, pl.address as lot_address,
          v.license_plate, v.vehicle_type,
          p.payment_id, p.amount as paid_amount, p.payment_method, p.status as payment_status
        FROM reservations r
        JOIN parking_slots ps ON r.slot_id = ps.slot_id
        JOIN parking_lots pl ON ps.lot_id = pl.lot_id
        JOIN vehicles v ON r.vehicle_id = v.vehicle_id
        LEFT JOIN payments p ON r.reservation_id = p.reservation_id
        WHERE r.driver_id = $1
        ORDER BY r.created_at DESC
        LIMIT $2 OFFSET $3
      `;
            queryParams = [userId, limit, offset];
        } else {
            queryText = `
        SELECT r.*, 
          ps.slot_number, ps.zone,
          pl.name as lot_name,
          v.license_plate,
          u.full_name as driver_name,
          p.amount as paid_amount, p.payment_method
        FROM reservations r
        JOIN parking_slots ps ON r.slot_id = ps.slot_id
        JOIN parking_lots pl ON ps.lot_id = pl.lot_id
        JOIN vehicles v ON r.vehicle_id = v.vehicle_id
        JOIN users u ON r.driver_id = u.user_id
        LEFT JOIN payments p ON r.reservation_id = p.reservation_id
        ORDER BY r.created_at DESC
        LIMIT $1 OFFSET $2
      `;
            queryParams = [limit, offset];
        }

        const result = await query(queryText, queryParams);

        res.json({ reservations: result.rows });
    })
);

// Cancel reservation
router.put('/:id/cancel',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const { id } = req.params;
        const userId = req.user.user_id;
        const role = req.user.role;

        const client = await getClient();

        try {
            await client.query('BEGIN');

            // Get reservation
            let reservationQuery = `SELECT * FROM reservations WHERE reservation_id = $1`;
            const queryParams = [id];

            if (role === 'driver') {
                reservationQuery += ` AND driver_id = $2`;
                queryParams.push(userId);
            }

            const reservationResult = await client.query(reservationQuery, queryParams);

            if (reservationResult.rows.length === 0) {
                await client.query('ROLLBACK');
                return res.status(404).json({ error: 'Reservation not found' });
            }

            const reservation = reservationResult.rows[0];

            if (reservation.status === 'cancelled') {
                await client.query('ROLLBACK');
                return res.status(400).json({ error: 'Reservation is already cancelled' });
            }

            // Update reservation status
            await client.query(
                `UPDATE reservations SET status = 'cancelled' WHERE reservation_id = $1`,
                [id]
            );

            // Update slot status to available
            const slotUpdate = await client.query(
                `UPDATE parking_slots SET status = 'available' WHERE slot_id = $1 RETURNING *`,
                [reservation.slot_id]
            );

            await client.query('COMMIT');

            // Broadcast updates
            broadcastSlotUpdate(slotUpdate.rows[0]);
            broadcastReservationUpdate({ ...reservation, status: 'cancelled' }, 'cancelled');

            res.json({ message: 'Reservation cancelled successfully' });
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        } finally {
            client.release();
        }
    })
);

// Extend reservation
router.put('/:id/extend',
    authenticateToken,
    authorizeRoles('driver'),
    asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { new_end_time } = req.body;
        const userId = req.user.user_id;

        // Get current reservation
        const reservationResult = await query(
            `SELECT * FROM reservations WHERE reservation_id = $1 AND driver_id = $2`,
            [id, userId]
        );

        if (reservationResult.rows.length === 0) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        const reservation = reservationResult.rows[0];

        // Validate new end time is after current end time
        if (!isAfter(parseISO(new_end_time), parseISO(reservation.end_time))) {
            return res.status(400).json({ error: 'New end time must be after current end time' });
        }

        // Recalculate cost
        const costData = await calculateParkingCost(
            reservation.slot_id,
            reservation.start_time,
            new_end_time
        );

        // Update reservation
        const updateResult = await query(
            `UPDATE reservations
       SET end_time = $1, estimated_cost = $2
       WHERE reservation_id = $3
       RETURNING *`,
            [new_end_time, costData.estimated_cost, id]
        );

        const updatedReservation = updateResult.rows[0];

        broadcastReservationUpdate(updatedReservation, 'updated');

        res.json({
            message: 'Reservation extended successfully',
            reservation: updatedReservation
        });
    })
);

export default router;
