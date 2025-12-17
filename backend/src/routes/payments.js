import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { broadcastPaymentUpdate } from '../services/socketService.js';

const router = express.Router();

// Initiate payment
router.post('/initiate',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const { reservation_id, payment_method } = req.body;
        const userId = req.user.user_id;

        if (!['mtn_momo', 'paypal', 'cash'].includes(payment_method)) {
            return res.status(400).json({ error: 'Invalid payment method' });
        }

        // Get reservation
        const reservationResult = await query(
            `SELECT * FROM reservations WHERE reservation_id = $1 AND driver_id = $2`,
            [reservation_id, userId]
        );

        if (reservationResult.rows.length === 0) {
            return res.status(404).json({ error: 'Reservation not found' });
        }

        const reservation = reservationResult.rows[0];

        if (reservation.is_paid) {
            return res.status(400).json({ error: 'Reservation is already paid' });
        }

        const amount = reservation.final_cost || reservation.estimated_cost;

        // Create payment record
        const paymentResult = await query(
            `INSERT INTO payments (reservation_id, amount, payment_method, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING *`,
            [reservation_id, amount, payment_method]
        );

        const payment = paymentResult.rows[0];

        // Simulate payment processing
        // In production, integrate with actual payment gateways
        if (payment_method === 'mtn_momo') {
            // Simulate MTN MoMo API call
            const transaction_ref = `MTN${Date.now()}${Math.random().toString(36).substr(2, 9)}`;

            // Update payment with transaction reference
            await query(
                `UPDATE payments 
         SET transaction_reference = $1, status = 'completed', payment_date = NOW()
         WHERE payment_id = $2`,
                [transaction_ref, payment.payment_id]
            );

            // Update reservation
            await query(
                `UPDATE reservations SET is_paid = true, final_cost = $1 WHERE reservation_id = $2`,
                [amount, reservation_id]
            );

            broadcastPaymentUpdate({ ...payment, status: 'completed', transaction_reference: transaction_ref });

            res.json({
                message: 'Payment processed successfully',
                payment: {
                    payment_id: payment.payment_id,
                    amount,
                    payment_method,
                    transaction_reference: transaction_ref,
                    status: 'completed'
                }
            });
        } else if (payment_method === 'paypal') {
            // Simulate PayPal API call
            const transaction_ref = `PAYPAL${Date.now()}${Math.random().toString(36).substr(2, 9)}`;

            await query(
                `UPDATE payments 
         SET transaction_reference = $1, status = 'completed', payment_date = NOW()
         WHERE payment_id = $2`,
                [transaction_ref, payment.payment_id]
            );

            await query(
                `UPDATE reservations SET is_paid = true, final_cost = $1 WHERE reservation_id = $2`,
                [amount, reservation_id]
            );

            broadcastPaymentUpdate({ ...payment, status: 'completed', transaction_reference: transaction_ref });

            res.json({
                message: 'Payment processed successfully',
                payment: {
                    payment_id: payment.payment_id,
                    amount,
                    payment_method,
                    transaction_reference: transaction_ref,
                    status: 'completed'
                }
            });
        } else if (payment_method === 'cash') {
            // Cash payment - mark as pending until manager confirms
            res.json({
                message: 'Cash payment initiated. Please pay at the parking lot.',
                payment: {
                    payment_id: payment.payment_id,
                    amount,
                    payment_method,
                    status: 'pending'
                }
            });
        }
    })
);

// MTN MoMo webhook (simulated)
router.post('/webhook/mtn',
    asyncHandler(async (req, res) => {
        const { transaction_ref, status } = req.body;

        // Find payment by transaction reference
        const paymentResult = await query(
            `SELECT * FROM payments WHERE transaction_reference = $1`,
            [transaction_ref]
        );

        if (paymentResult.rows.length === 0) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        const payment = paymentResult.rows[0];

        // Update payment status
        await query(
            `UPDATE payments SET status = $1, payment_date = NOW() WHERE payment_id = $2`,
            [status, payment.payment_id]
        );

        if (status === 'completed') {
            await query(
                `UPDATE reservations SET is_paid = true WHERE reservation_id = $1`,
                [payment.reservation_id]
            );
        }

        broadcastPaymentUpdate({ ...payment, status });

        res.json({ message: 'Webhook processed' });
    })
);

// PayPal webhook (simulated)
router.post('/webhook/paypal',
    asyncHandler(async (req, res) => {
        const { transaction_ref, status } = req.body;

        const paymentResult = await query(
            `SELECT * FROM payments WHERE transaction_reference = $1`,
            [transaction_ref]
        );

        if (paymentResult.rows.length === 0) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        const payment = paymentResult.rows[0];

        await query(
            `UPDATE payments SET status = $1, payment_date = NOW() WHERE payment_id = $2`,
            [status, payment.payment_id]
        );

        if (status === 'completed') {
            await query(
                `UPDATE reservations SET is_paid = true WHERE reservation_id = $1`,
                [payment.reservation_id]
            );
        }

        broadcastPaymentUpdate({ ...payment, status });

        res.json({ message: 'Webhook processed' });
    })
);

// Get payment history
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
        SELECT p.*, r.start_time, r.end_time,
          ps.slot_number, pl.name as lot_name
        FROM payments p
        JOIN reservations r ON p.reservation_id = r.reservation_id
        JOIN parking_slots ps ON r.slot_id = ps.slot_id
        JOIN parking_lots pl ON ps.lot_id = pl.lot_id
        WHERE r.driver_id = $1
        ORDER BY p.created_at DESC
        LIMIT $2 OFFSET $3
      `;
            queryParams = [userId, limit, offset];
        } else {
            queryText = `
        SELECT p.*, r.start_time, r.end_time,
          ps.slot_number, pl.name as lot_name,
          u.full_name as driver_name
        FROM payments p
        JOIN reservations r ON p.reservation_id = r.reservation_id
        JOIN parking_slots ps ON r.slot_id = ps.slot_id
        JOIN parking_lots pl ON ps.lot_id = pl.lot_id
        JOIN users u ON r.driver_id = u.user_id
        ORDER BY p.created_at DESC
        LIMIT $1 OFFSET $2
      `;
            queryParams = [limit, offset];
        }

        const result = await query(queryText, queryParams);

        res.json({ payments: result.rows });
    })
);

// Get payment statistics (Manager/Admin)
router.get('/stats',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const { start_date, end_date } = req.query;

        let whereClause = 'WHERE status = \'completed\'';
        const queryParams = [];

        if (start_date && end_date) {
            whereClause += ' AND p.payment_date BETWEEN $1 AND $2';
            queryParams.push(start_date, end_date);
        }

        const result = await query(
            `SELECT 
        COUNT(*) as total_transactions,
        COALESCE(SUM(amount), 0) as total_revenue,
        COALESCE(AVG(amount), 0) as average_transaction,
        COUNT(CASE WHEN payment_method = 'mtn_momo' THEN 1 END) as mtn_count,
        COALESCE(SUM(CASE WHEN payment_method = 'mtn_momo' THEN amount ELSE 0 END), 0) as mtn_revenue,
        COUNT(CASE WHEN payment_method = 'paypal' THEN 1 END) as paypal_count,
        COALESCE(SUM(CASE WHEN payment_method = 'paypal' THEN amount ELSE 0 END), 0) as paypal_revenue,
        COUNT(CASE WHEN payment_method = 'cash' THEN 1 END) as cash_count,
        COALESCE(SUM(CASE WHEN payment_method = 'cash' THEN amount ELSE 0 END), 0) as cash_revenue
       FROM payments p
       ${whereClause}`,
            queryParams
        );

        res.json({ stats: result.rows[0] });
    })
);

export default router;
