import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { parkingLotValidation, parkingSlotValidation, validate } from '../middleware/validation.js';
import { broadcastSlotUpdate, broadcastOccupancyUpdate } from '../services/socketService.js';

const router = express.Router();

// Get all parking lots
router.get('/lots', asyncHandler(async (req, res) => {
    const result = await query(
        `SELECT pl.*, 
      COUNT(ps.slot_id) as total_slots,
      COUNT(CASE WHEN ps.status = 'available' THEN 1 END) as available_slots,
      COUNT(CASE WHEN ps.status = 'occupied' THEN 1 END) as occupied_slots,
      COUNT(CASE WHEN ps.status = 'reserved' THEN 1 END) as reserved_slots
     FROM parking_lots pl
     LEFT JOIN parking_slots ps ON pl.lot_id = ps.lot_id
     GROUP BY pl.lot_id
     ORDER BY pl.name`
    );

    res.json({ lots: result.rows });
}));

// Get specific parking lot
router.get('/lots/:id', asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await query(
        `SELECT pl.*, 
      COUNT(ps.slot_id) as total_slots,
      COUNT(CASE WHEN ps.status = 'available' THEN 1 END) as available_slots
     FROM parking_lots pl
     LEFT JOIN parking_slots ps ON pl.lot_id = ps.lot_id
     WHERE pl.lot_id = $1
     GROUP BY pl.lot_id`,
        [id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'Parking lot not found' });
    }

    res.json({ lot: result.rows[0] });
}));

// Create parking lot (Admin only)
router.post('/lots',
    authenticateToken,
    authorizeRoles('admin'),
    parkingLotValidation,
    validate,
    asyncHandler(async (req, res) => {
        const { name, address, total_slots, latitude, longitude } = req.body;

        const result = await query(
            `INSERT INTO parking_lots (name, address, total_slots, latitude, longitude)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [name, address, total_slots, latitude, longitude]
        );

        res.status(201).json({
            message: 'Parking lot created successfully',
            lot: result.rows[0]
        });
    })
);

// Get slots for a specific lot
router.get('/lots/:id/slots', asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await query(
        `SELECT ps.*, 
      r.reservation_id, r.driver_id, r.end_time as reserved_until,
      u.full_name as reserved_by
     FROM parking_slots ps
     LEFT JOIN reservations r ON ps.slot_id = r.slot_id 
       AND r.status IN ('active', 'pending')
       AND r.end_time > NOW()
     LEFT JOIN users u ON r.driver_id = u.user_id
     WHERE ps.lot_id = $1
     ORDER BY ps.slot_number`,
        [id]
    );

    res.json({ slots: result.rows });
}));

// Create parking slot (Admin/Manager)
router.post('/slots',
    authenticateToken,
    authorizeRoles('admin', 'manager'),
    parkingSlotValidation,
    validate,
    asyncHandler(async (req, res) => {
        const { lot_id, slot_number, zone, slot_type } = req.body;

        const result = await query(
            `INSERT INTO parking_slots (lot_id, slot_number, zone, slot_type)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
            [lot_id, slot_number, zone, slot_type]
        );

        res.status(201).json({
            message: 'Parking slot created successfully',
            slot: result.rows[0]
        });
    })
);

// Update slot status (Manager only - for manual check-in/out)
router.put('/slots/:id/status',
    authenticateToken,
    authorizeRoles('manager', 'admin'),
    asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { status } = req.body;

        if (!['available', 'occupied', 'reserved', 'maintenance'].includes(status)) {
            return res.status(400).json({ error: 'Invalid status' });
        }

        const result = await query(
            `UPDATE parking_slots
       SET status = $1
       WHERE slot_id = $2
       RETURNING *`,
            [status, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Slot not found' });
        }

        const slot = result.rows[0];

        // Broadcast real-time update
        broadcastSlotUpdate(slot);

        // Update occupancy stats
        const occupancyResult = await query(
            `SELECT 
        COUNT(*) as total,
        COUNT(CASE WHEN status = 'available' THEN 1 END) as available,
        COUNT(CASE WHEN status = 'occupied' THEN 1 END) as occupied,
        COUNT(CASE WHEN status = 'reserved' THEN 1 END) as reserved
       FROM parking_slots
       WHERE lot_id = $1`,
            [slot.lot_id]
        );

        broadcastOccupancyUpdate(slot.lot_id, occupancyResult.rows[0]);

        res.json({
            message: 'Slot status updated successfully',
            slot
        });
    })
);

// Get occupancy statistics
router.get('/lots/:id/occupancy', asyncHandler(async (req, res) => {
    const { id } = req.params;

    const result = await query(
        `SELECT 
      COUNT(*) as total_slots,
      COUNT(CASE WHEN status = 'available' THEN 1 END) as available,
      COUNT(CASE WHEN status = 'occupied' THEN 1 END) as occupied,
      COUNT(CASE WHEN status = 'reserved' THEN 1 END) as reserved,
      COUNT(CASE WHEN status = 'maintenance' THEN 1 END) as maintenance,
      ROUND(COUNT(CASE WHEN status = 'occupied' THEN 1 END)::numeric / NULLIF(COUNT(*), 0) * 100, 2) as occupancy_percentage
     FROM parking_slots
     WHERE lot_id = $1`,
        [id]
    );

    res.json({ occupancy: result.rows[0] });
}));

export default router;
