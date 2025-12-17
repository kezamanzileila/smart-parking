import bcrypt from 'bcryptjs';
import pool from './src/config/database.js';

async function createTestUsers() {
    try {
        console.log('Creating test users...');

        // Hash passwords
        const adminPassword = await bcrypt.hash('admin123', 10);
        const managerPassword = await bcrypt.hash('manager123', 10);
        const driverPassword = await bcrypt.hash('driver123', 10);

        // Delete existing test users if they exist
        await pool.query(`
      DELETE FROM users WHERE email IN ('admin@parking.com', 'manager@parking.com', 'driver@parking.com')
    `);

        // Insert users with properly hashed passwords
        await pool.query(`
      INSERT INTO users (email, password_hash, full_name, role, phone_number, mobile_money_number) VALUES
      ('admin@parking.com', $1, 'Admin User', 'admin', '+250788123456', '+250788123456'),
      ('manager@parking.com', $2, 'Manager User', 'manager', '+250788234567', '+250788234567'),
      ('driver@parking.com', $3, 'Driver User', 'driver', '+250788345678', '+250788345678')
    `, [adminPassword, managerPassword, driverPassword]);

        console.log('✅ Test users created successfully!');
        console.log('\nLogin credentials:');
        console.log('Admin: admin@parking.com / admin123');
        console.log('Manager: manager@parking.com / manager123');
        console.log('Driver: driver@parking.com / driver123');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error creating users:', error);
        process.exit(1);
    }
}

createTestUsers();
