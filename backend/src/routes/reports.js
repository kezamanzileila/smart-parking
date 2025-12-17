import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Get occupancy report
router.get('/occupancy',
    authenticateToken,
    authorizeRoles('manager', 'admin'),
    asyncHandler(async (req, res) => {
        const { start_date, end_date, lot_id } = req.query;

        let queryText = `
            SELECT 
                pl.name as lot_name,
                pl.total_slots,
                COUNT(CASE WHEN ps.status = 'available' THEN 1 END) as available_slots,
                COUNT(CASE WHEN ps.status = 'occupied' THEN 1 END) as occupied_slots,
                COUNT(CASE WHEN ps.status = 'reserved' THEN 1 END) as reserved_slots,
                ROUND((COUNT(CASE WHEN ps.status != 'available' THEN 1 END)::numeric / pl.total_slots * 100), 2) as occupancy_percentage
            FROM parking_lots pl
            LEFT JOIN parking_slots ps ON pl.lot_id = ps.lot_id
        `;

        const queryParams = [];
        if (lot_id) {
            queryText += ` WHERE pl.lot_id = $1`;
            queryParams.push(lot_id);
        }

        queryText += ` GROUP BY pl.lot_id, pl.name, pl.total_slots ORDER BY pl.name`;

        const result = await query(queryText, queryParams);

        res.json({ report: result.rows });
    })
);

// Get revenue report
router.get('/revenue',
    authenticateToken,
    authorizeRoles('manager', 'admin'),
    asyncHandler(async (req, res) => {
        const { start_date, end_date, group_by = 'day' } = req.query;

        const groupByClause = group_by === 'month'
            ? "TO_CHAR(p.created_at, 'YYYY-MM')"
            : "TO_CHAR(p.created_at, 'YYYY-MM-DD')";

        let queryText = `
            SELECT 
                ${groupByClause} as period,
                COUNT(*) as total_transactions,
                SUM(p.amount) as total_revenue,
                SUM(CASE WHEN p.payment_method = 'mtn_momo' THEN p.amount ELSE 0 END) as mtn_revenue,
                SUM(CASE WHEN p.payment_method = 'paypal' THEN p.amount ELSE 0 END) as paypal_revenue,
                SUM(CASE WHEN p.payment_method = 'cash' THEN p.amount ELSE 0 END) as cash_revenue,
                AVG(p.amount) as avg_transaction
            FROM payments p
            WHERE p.status = 'completed'
        `;

        const queryParams = [];
        if (start_date) {
            queryParams.push(start_date);
            queryText += ` AND p.created_at >= $${queryParams.length}`;
        }
        if (end_date) {
            queryParams.push(end_date);
            queryText += ` AND p.created_at <= $${queryParams.length}`;
        }

        queryText += ` GROUP BY period ORDER BY period DESC`;

        const result = await query(queryText, queryParams);

        res.json({ report: result.rows });
    })
);

// Get reservations report
router.get('/reservations',
    authenticateToken,
    authorizeRoles('manager', 'admin'),
    asyncHandler(async (req, res) => {
        const { start_date, end_date, status } = req.query;

        let queryText = `
            SELECT 
                r.status,
                COUNT(*) as count,
                SUM(r.estimated_cost) as total_value,
                AVG(EXTRACT(EPOCH FROM (r.end_time - r.start_time))/3600) as avg_duration_hours
            FROM reservations r
            WHERE 1=1
        `;

        const queryParams = [];
        if (start_date) {
            queryParams.push(start_date);
            queryText += ` AND r.created_at >= $${queryParams.length}`;
        }
        if (end_date) {
            queryParams.push(end_date);
            queryText += ` AND r.created_at <= $${queryParams.length}`;
        }
        if (status) {
            queryParams.push(status);
            queryText += ` AND r.status = $${queryParams.length}`;
        }

        queryText += ` GROUP BY r.status ORDER BY count DESC`;

        const result = await query(queryText, queryParams);

        res.json({ report: result.rows });
    })
);

// Get usage analytics
router.get('/analytics',
    authenticateToken,
    authorizeRoles('manager', 'admin'),
    asyncHandler(async (req, res) => {
        const { days = 30 } = req.query;

        const analytics = await query(`
            SELECT 
                (SELECT COUNT(*) FROM users WHERE role = 'driver') as total_drivers,
                (SELECT COUNT(*) FROM vehicles) as total_vehicles,
                (SELECT COUNT(*) FROM reservations WHERE created_at >= NOW() - INTERVAL '${days} days') as recent_reservations,
                (SELECT COUNT(*) FROM reservations WHERE status = 'active') as active_reservations,
                (SELECT SUM(amount) FROM payments WHERE status = 'completed' AND created_at >= NOW() - INTERVAL '${days} days') as recent_revenue,
                (SELECT COUNT(DISTINCT driver_id) FROM reservations WHERE created_at >= NOW() - INTERVAL '${days} days') as active_users
        `);

        // Peak hours analysis
        const peakHours = await query(`
            SELECT 
                EXTRACT(HOUR FROM start_time) as hour,
                COUNT(*) as reservation_count
            FROM reservations
            WHERE created_at >= NOW() - INTERVAL '${days} days'
            GROUP BY hour
            ORDER BY reservation_count DESC
            LIMIT 5
        `);

        // Popular parking lots
        const popularLots = await query(`
            SELECT 
                pl.name,
                COUNT(r.reservation_id) as reservation_count,
                SUM(r.estimated_cost) as total_revenue
            FROM parking_lots pl
            LEFT JOIN parking_slots ps ON pl.lot_id = ps.lot_id
            LEFT JOIN reservations r ON ps.slot_id = r.slot_id
            WHERE r.created_at >= NOW() - INTERVAL '${days} days'
            GROUP BY pl.lot_id, pl.name
            ORDER BY reservation_count DESC
        `);

        res.json({
            summary: analytics.rows[0],
            peak_hours: peakHours.rows,
            popular_lots: popularLots.rows
        });
    })
);

export default router;
