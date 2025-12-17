import express from 'express';
import bcrypt from 'bcryptjs';
import { query } from '../config/database.js';
import { generateToken, authenticateToken } from '../middleware/auth.js';
import { registerValidation, loginValidation, validate } from '../middleware/validation.js';
import { asyncHandler } from '../middleware/errorHandler.js';

const router = express.Router();

// Register new user
router.post('/register', registerValidation, validate, asyncHandler(async (req, res) => {
    const { email, password, full_name, role, phone_number, mobile_money_number } = req.body;

    // Hash password
    const password_hash = await bcrypt.hash(password, 10);

    // Insert user
    const result = await query(
        `INSERT INTO users (email, password_hash, full_name, role, phone_number, mobile_money_number)
     VALUES ($1, $2, $3, $4, $5, $6)
     RETURNING user_id, email, full_name, role, created_at`,
        [email, password_hash, full_name, role, phone_number, mobile_money_number]
    );

    const user = result.rows[0];
    const token = generateToken(user.user_id, user.role);

    res.status(201).json({
        message: 'User registered successfully',
        user: {
            user_id: user.user_id,
            email: user.email,
            full_name: user.full_name,
            role: user.role
        },
        token
    });
}));

// Login user
router.post('/login', loginValidation, validate, asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    // Find user
    const result = await query(
        'SELECT user_id, email, password_hash, full_name, role, is_active FROM users WHERE email = $1',
        [email]
    );

    if (result.rows.length === 0) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    const user = result.rows[0];

    // Check if account is active
    if (!user.is_active) {
        return res.status(403).json({ error: 'Account is deactivated' });
    }

    // Verify password
    const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (!isValidPassword) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Generate token
    const token = generateToken(user.user_id, user.role);

    res.json({
        message: 'Login successful',
        user: {
            user_id: user.user_id,
            email: user.email,
            full_name: user.full_name,
            role: user.role
        },
        token
    });
}));

// Get current user profile
router.get('/profile', authenticateToken, asyncHandler(async (req, res) => {
    const result = await query(
        `SELECT user_id, email, full_name, role, phone_number, mobile_money_number, created_at
     FROM users WHERE user_id = $1`,
        [req.user.user_id]
    );

    if (result.rows.length === 0) {
        return res.status(404).json({ error: 'User not found' });
    }

    res.json({ user: result.rows[0] });
}));

// Update user profile
router.put('/profile', authenticateToken, asyncHandler(async (req, res) => {
    const { full_name, phone_number, mobile_money_number } = req.body;

    const result = await query(
        `UPDATE users 
     SET full_name = COALESCE($1, full_name),
         phone_number = COALESCE($2, phone_number),
         mobile_money_number = COALESCE($3, mobile_money_number)
     WHERE user_id = $4
     RETURNING user_id, email, full_name, role, phone_number, mobile_money_number`,
        [full_name, phone_number, mobile_money_number, req.user.user_id]
    );

    res.json({
        message: 'Profile updated successfully',
        user: result.rows[0]
    });
}));

export default router;
