import express from 'express';
import { query } from '../config/database.js';
import { authenticateToken, authorizeRoles } from '../middleware/auth.js';
import { asyncHandler } from '../middleware/errorHandler.js';
import { vehicleValidation, validate } from '../middleware/validation.js';

const router = express.Router();

// Get all vehicles for current driver
router.get('/',
    authenticateToken,
    authorizeRoles('driver'),
    asyncHandler(async (req, res) => {
        const result = await query(
            `SELECT * FROM vehicles WHERE driver_id = $1 ORDER BY created_at DESC`,
            [req.user.user_id]
        );

        res.json({ vehicles: result.rows });
    })
);

// Add new vehicle
router.post('/',
    authenticateToken,
    authorizeRoles('driver'),
    vehicleValidation,
    validate,
    asyncHandler(async (req, res) => {
        const { license_plate, vehicle_type, make, model, color } = req.body;

        const result = await query(
            `INSERT INTO vehicles (driver_id, license_plate, vehicle_type, make, model, color)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
            [req.user.user_id, license_plate, vehicle_type, make, model, color]
        );

        res.status(201).json({
            message: 'Vehicle added successfully',
            vehicle: result.rows[0]
        });
    })
);

// Update vehicle
router.put('/:id',
    authenticateToken,
    authorizeRoles('driver'),
    asyncHandler(async (req, res) => {
        const { id } = req.params;
        const { license_plate, vehicle_type, make, model, color } = req.body;

        const result = await query(
            `UPDATE vehicles
       SET license_plate = COALESCE($1, license_plate),
           vehicle_type = COALESCE($2, vehicle_type),
           make = COALESCE($3, make),
           model = COALESCE($4, model),
           color = COALESCE($5, color)
       WHERE vehicle_id = $6 AND driver_id = $7
       RETURNING *`,
            [license_plate, vehicle_type, make, model, color, id, req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vehicle not found' });
        }

        res.json({
            message: 'Vehicle updated successfully',
            vehicle: result.rows[0]
        });
    })
);

// Delete vehicle
router.delete('/:id',
    authenticateToken,
    authorizeRoles('driver'),
    asyncHandler(async (req, res) => {
        const { id } = req.params;

        const result = await query(
            `DELETE FROM vehicles WHERE vehicle_id = $1 AND driver_id = $2 RETURNING *`,
            [id, req.user.user_id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Vehicle not found' });
        }

        res.json({ message: 'Vehicle deleted successfully' });
    })
);

export default router;
