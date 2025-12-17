import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Get user notifications
router.get('/',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const userId = req.user.user_id;
        const { limit = 50, unread_only = false } = req.query;

        let queryText = `
            SELECT * FROM notifications
            WHERE user_id = $1
        `;

        const queryParams = [userId];

        if (unread_only === 'true') {
            queryText += ` AND is_read = FALSE`;
        }

        queryText += ` ORDER BY created_at DESC LIMIT $2`;
        queryParams.push(limit);

        const result = await query(queryText, queryParams);

        res.json({ notifications: result.rows });
    })
);

// Mark notification as read
router.put('/:id/read',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const { id } = req.params;
        const userId = req.user.user_id;

        const result = await query(
            `UPDATE notifications 
             SET is_read = TRUE 
             WHERE notification_id = $1 AND user_id = $2
             RETURNING *`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        res.json({ notification: result.rows[0] });
    })
);

// Mark all notifications as read
router.put('/read-all',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const userId = req.user.user_id;

        await query(
            `UPDATE notifications 
             SET is_read = TRUE 
             WHERE user_id = $1 AND is_read = FALSE`,
            [userId]
        );

        res.json({ message: 'All notifications marked as read' });
    })
);

// Delete notification
router.delete('/:id',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const { id } = req.params;
        const userId = req.user.user_id;

        const result = await query(
            `DELETE FROM notifications 
             WHERE notification_id = $1 AND user_id = $2
             RETURNING *`,
            [id, userId]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Notification not found' });
        }

        res.json({ message: 'Notification deleted' });
    })
);

// Get unread count
router.get('/unread/count',
    authenticateToken,
    asyncHandler(async (req, res) => {
        const userId = req.user.user_id;

        const result = await query(
            `SELECT COUNT(*) as unread_count 
             FROM notifications 
             WHERE user_id = $1 AND is_read = FALSE`,
            [userId]
        );

        res.json({ unread_count: parseInt(result.rows[0].unread_count) });
    })
);

export default router;
