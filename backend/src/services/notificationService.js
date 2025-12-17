import { query } from '../config/database.js';
import { sendNotification } from './socketService.js';

/**
 * Create a notification for a user
 * @param {UUID} userId - User ID to notify
 * @param {string} title - Notification title
 * @param {string} message - Notification message
 * @param {string} type - Notification type (booking, payment, system, alert)
 * @param {UUID} relatedId - Optional related entity ID
 */
export async function createNotification(userId, title, message, type, relatedId = null) {
    try {
        const result = await query(
            `INSERT INTO notifications (user_id, title, message, type, related_id)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING *`,
            [userId, title, message, type, relatedId]
        );

        const notification = result.rows[0];

        // Send real-time notification via WebSocket
        sendNotification(userId, notification);

        return notification;
    } catch (error) {
        console.error('Error creating notification:', error);
        // Don't throw - notifications are not critical
        return null;
    }
}

/**
 * Notify managers about new booking
 * @param {Object} reservation - Reservation data
 */
export async function notifyManagersNewBooking(reservation) {
    try {
        // Get all managers
        const managersResult = await query(
            `SELECT user_id FROM users WHERE role IN ('manager', 'admin')`
        );

        const title = '🅿️ New Parking Reservation';
        const message = `New reservation for Slot ${reservation.slot_number} at ${reservation.lot_name}`;

        // Create notifications for all managers
        for (const manager of managersResult.rows) {
            await createNotification(
                manager.user_id,
                title,
                message,
                'booking',
                reservation.reservation_id
            );
        }
    } catch (error) {
        console.error('Error notifying managers:', error);
    }
}

/**
 * Notify managers about new payment
 * @param {Object} payment - Payment data
 */
export async function notifyManagersNewPayment(payment) {
    try {
        // Get all managers
        const managersResult = await query(
            `SELECT user_id FROM users WHERE role IN ('manager', 'admin')`
        );

        const title = '💳 Payment Received';
        const message = `Payment of $${payment.amount} received via ${payment.payment_method.toUpperCase()}`;

        // Create notifications for all managers
        for (const manager of managersResult.rows) {
            await createNotification(
                manager.user_id,
                title,
                message,
                'payment',
                payment.payment_id
            );
        }
    } catch (error) {
        console.error('Error notifying managers:', error);
    }
}

/**
 * Notify driver about payment confirmation
 * @param {UUID} driverId - Driver user ID
 * @param {Object} payment - Payment data
 */
export async function notifyDriverPaymentConfirmed(driverId, payment) {
    try {
        const title = '✅ Payment Confirmed';
        const message = `Your payment of $${payment.amount} has been confirmed. QR code is ready!`;

        await createNotification(
            driverId,
            title,
            message,
            'payment',
            payment.payment_id
        );
    } catch (error) {
        console.error('Error notifying driver:', error);
    }
}

/**
 * Notify driver about reservation confirmation
 * @param {UUID} driverId - Driver user ID
 * @param {Object} reservation - Reservation data
 */
export async function notifyDriverReservationConfirmed(driverId, reservation) {
    try {
        const title = '🎉 Reservation Confirmed';
        const message = `Your parking spot (Slot ${reservation.slot_number}) has been reserved!`;

        await createNotification(
            driverId,
            title,
            message,
            'booking',
            reservation.reservation_id
        );
    } catch (error) {
        console.error('Error notifying driver:', error);
    }
}
