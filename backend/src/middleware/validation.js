import { body, validationResult } from 'express-validator';

// Validation middleware to check for errors
export const validate = (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }
    next();
};

// Registration validation rules
export const registerValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('full_name').trim().notEmpty().withMessage('Full name is required'),
    body('role').isIn(['admin', 'manager', 'driver']).withMessage('Invalid role'),
    body('phone_number').optional().isMobilePhone().withMessage('Invalid phone number'),
];

// Login validation rules
export const loginValidation = [
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').notEmpty().withMessage('Password is required'),
];

// Vehicle validation rules
export const vehicleValidation = [
    body('license_plate').trim().notEmpty().withMessage('License plate is required'),
    body('vehicle_type').trim().notEmpty().withMessage('Vehicle type is required'),
];

// Reservation validation rules
export const reservationValidation = [
    body('vehicle_id').isUUID().withMessage('Valid vehicle ID is required'),
    body('slot_id').isUUID().withMessage('Valid slot ID is required'),
    body('duration_hours').isInt({ min: 1, max: 24 }).withMessage('Duration must be between 1 and 24 hours'),
];

// Parking lot validation rules
export const parkingLotValidation = [
    body('name').trim().notEmpty().withMessage('Lot name is required'),
    body('address').trim().notEmpty().withMessage('Address is required'),
    body('total_slots').isInt({ min: 1 }).withMessage('Total slots must be a positive integer'),
];

// Parking slot validation rules
export const parkingSlotValidation = [
    body('lot_id').isUUID().withMessage('Valid lot ID is required'),
    body('slot_number').trim().notEmpty().withMessage('Slot number is required'),
    body('status').optional().isIn(['available', 'occupied', 'reserved', 'maintenance'])
        .withMessage('Invalid status'),
];

// Pricing rule validation rules
export const pricingRuleValidation = [
    body('name').trim().notEmpty().withMessage('Rule name is required'),
    body('pricing_type').isIn(['hourly', 'daily', 'peak', 'off_peak'])
        .withMessage('Invalid pricing type'),
    body('base_rate').isFloat({ min: 0 }).withMessage('Base rate must be a positive number'),
];
