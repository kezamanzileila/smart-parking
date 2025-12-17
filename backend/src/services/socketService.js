import { Server } from 'socket.io';

let io;

// Initialize Socket.io
export const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: process.env.FRONTEND_URL || 'http://localhost:5173',
            methods: ['GET', 'POST']
        }
    });

    io.on('connection', (socket) => {
        console.log(`✅ Client connected: ${socket.id}`);

        // Join room based on user role
        socket.on('join', (data) => {
            const { userId, role } = data;
            socket.join(role); // Join role-based room (admin, manager, driver)
            socket.join(userId); // Join user-specific room
            console.log(`User ${userId} (${role}) joined rooms`);
        });

        socket.on('disconnect', () => {
            console.log(`❌ Client disconnected: ${socket.id}`);
        });
    });

    return io;
};

// Get Socket.io instance
export const getIO = () => {
    if (!io) {
        throw new Error('Socket.io not initialized');
    }
    return io;
};

// Broadcast slot status update
export const broadcastSlotUpdate = (slot) => {
    if (io) {
        io.emit('slot_update', {
            slot_id: slot.slot_id,
            slot_number: slot.slot_number,
            lot_id: slot.lot_id,
            status: slot.status,
            updated_at: slot.updated_at
        });
        console.log(`📡 Broadcasted slot update: ${slot.slot_number} - ${slot.status}`);
    }
};

// Broadcast reservation update
export const broadcastReservationUpdate = (reservation, action) => {
    if (io) {
        // Notify all managers and admins
        io.to('manager').to('admin').emit('reservation_update', {
            action, // 'created', 'updated', 'cancelled'
            reservation
        });

        // Notify specific driver
        io.to(reservation.driver_id).emit('reservation_update', {
            action,
            reservation
        });

        console.log(`📡 Broadcasted reservation ${action}: ${reservation.reservation_id}`);
    }
};

// Broadcast payment update
export const broadcastPaymentUpdate = (payment) => {
    if (io) {
        // Notify managers and admins
        io.to('manager').to('admin').emit('payment_update', {
            payment_id: payment.payment_id,
            reservation_id: payment.reservation_id,
            amount: payment.amount,
            status: payment.status,
            payment_method: payment.payment_method
        });

        console.log(`📡 Broadcasted payment update: ${payment.payment_id} - ${payment.status}`);
    }
};

// Send notification to specific user
export const sendNotification = (userId, notification) => {
    if (io) {
        io.to(userId).emit('notification', {
            type: notification.type, // 'warning', 'info', 'success', 'error'
            title: notification.title,
            message: notification.message,
            timestamp: new Date()
        });

        console.log(`📨 Sent notification to user ${userId}: ${notification.title}`);
    }
};

// Broadcast occupancy update
export const broadcastOccupancyUpdate = (lotId, occupancyData) => {
    if (io) {
        io.emit('occupancy_update', {
            lot_id: lotId,
            ...occupancyData
        });
    }
};

export default {
    initializeSocket,
    getIO,
    broadcastSlotUpdate,
    broadcastReservationUpdate,
    broadcastPaymentUpdate,
    sendNotification,
    broadcastOccupancyUpdate
};
