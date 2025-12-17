import jwt from 'jsonwebtoken';
import { query } from '../config/database.js';

// Verify JWT token middleware
export const authenticateToken = async (req, res, next) => {
    try {
        const authHeader = req.headers['authorization'];
        const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

        if (!token) {
            return res.status(401).json({ error: 'Access token required' });
        }

        jwt.verify(token, process.env.JWT_SECRET, async (err, decoded) => {
            if (err) {
                return res.status(403).json({ error: 'Invalid or expired token' });
            }

            // Fetch user from database
            const result = await query(
                'SELECT user_id, email, role, full_name, is_active FROM users WHERE user_id = $1',
                [decoded.userId]
            );

            if (result.rows.length === 0) {
                return res.status(404).json({ error: 'User not found' });
            }

            const user = result.rows[0];

            if (!user.is_active) {
                return res.status(403).json({ error: 'Account is deactivated' });
            }

            req.user = user;
            next();
        });
    } catch (error) {
        console.error('Authentication error:', error);
        res.status(500).json({ error: 'Authentication failed' });
    }
};

// Role-based access control middleware
export const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ error: 'Authentication required' });
        }

        if (!allowedRoles.includes(req.user.role)) {
            return res.status(403).json({
                error: 'Access denied. Insufficient permissions.',
                requiredRoles: allowedRoles,
                userRole: req.user.role
            });
        }

        next();
    };
};

// Generate JWT token
export const generateToken = (userId, role) => {
    return jwt.sign(
        { userId, role },
        process.env.JWT_SECRET,
        { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );
};

// Audit log middleware
export const auditLog = (action, entityType) => {
    return async (req, res, next) => {
        // Store original send function
        const originalSend = res.send;

        // Override send function to log after successful response
        res.send = function (data) {
            // Only log successful operations (2xx status codes)
            if (res.statusCode >= 200 && res.statusCode < 300) {
                const logData = {
                    user_id: req.user?.user_id || null,
                    action,
                    entity_type: entityType,
                    entity_id: req.params.id || null,
                    new_value: req.body || null,
                    ip_address: req.ip || req.connection.remoteAddress
                };

                // Log asynchronously without blocking response
                query(
                    `INSERT INTO audit_logs (user_id, action, entity_type, entity_id, new_value, ip_address)
           VALUES ($1, $2, $3, $4, $5, $6)`,
                    [
                        logData.user_id,
                        logData.action,
                        logData.entity_type,
                        logData.entity_id,
                        JSON.stringify(logData.new_value),
                        logData.ip_address
                    ]
                ).catch(err => console.error('Audit log error:', err));
            }

            // Call original send function
            originalSend.call(this, data);
        };

        next();
    };
};
