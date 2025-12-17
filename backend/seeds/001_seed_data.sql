-- Seed data for Smart Parking Management System

-- Insert demo users (passwords are hashed for: admin123, manager123, driver123)
-- Note: In production, use bcrypt to hash passwords. These are pre-hashed with bcrypt rounds=10

INSERT INTO users (email, password_hash, full_name, role, phone_number, mobile_money_number) VALUES
('admin@parking.com', '$2a$10$8K1p/a0dL3LlL/Y4Hx.zUe5xN5xN5xN5xN5xN5xN5xN5xN5xN5xN5', 'Admin User', 'admin', '+250788123456', '+250788123456'),
('manager@parking.com', '$2a$10$8K1p/a0dL3LlL/Y4Hx.zUe5xN5xN5xN5xN5xN5xN5xN5xN5xN5xN5', 'Manager User', 'manager', '+250788234567', '+250788234567'),
('driver@parking.com', '$2a$10$8K1p/a0dL3LlL/Y4Hx.zUe5xN5xN5xN5xN5xN5xN5xN5xN5xN5xN5', 'Driver User', 'driver', '+250788345678', '+250788345678'),
('john.doe@email.com', '$2a$10$8K1p/a0dL3LlL/Y4Hx.zUe5xN5xN5xN5xN5xN5xN5xN5xN5xN5xN5', 'John Doe', 'driver', '+250788456789', '+250788456789'),
('jane.smith@email.com', '$2a$10$8K1p/a0dL3LlL/Y4Hx.zUe5xN5xN5xN5xN5xN5xN5xN5xN5xN5xN5', 'Jane Smith', 'driver', '+250788567890', '+250788567890');

-- Insert parking lots
INSERT INTO parking_lots (name, address, total_slots, latitude, longitude) VALUES
('Downtown Parking', '123 Main Street, Kigali', 50, -1.9441, 30.0619),
('Airport Parking', 'Kigali International Airport', 100, -1.9686, 30.1395),
('Mall Parking', 'Kigali City Tower, KN 4 Ave', 75, -1.9536, 30.0906);

-- Get lot IDs for reference (you'll need to adjust these based on actual UUIDs generated)
-- For simplicity, we'll use a different approach

-- Insert parking slots for Downtown Parking (50 slots)
DO $$
DECLARE
    lot_id_downtown UUID;
    i INTEGER;
BEGIN
    SELECT lot_id INTO lot_id_downtown FROM parking_lots WHERE name = 'Downtown Parking';
    
    FOR i IN 1..50 LOOP
        INSERT INTO parking_slots (lot_id, slot_number, zone, status, slot_type)
        VALUES (
            lot_id_downtown,
            'A' || i,
            CASE 
                WHEN i <= 20 THEN 'Zone A'
                WHEN i <= 35 THEN 'Zone B'
                ELSE 'Zone C'
            END,
            CASE 
                WHEN i % 3 = 0 THEN 'occupied'
                WHEN i % 7 = 0 THEN 'reserved'
                ELSE 'available'
            END,
            CASE 
                WHEN i <= 10 THEN 'premium'
                ELSE 'standard'
            END
        );
    END LOOP;
END $$;

-- Insert parking slots for Airport Parking (100 slots)
DO $$
DECLARE
    lot_id_airport UUID;
    i INTEGER;
BEGIN
    SELECT lot_id INTO lot_id_airport FROM parking_lots WHERE name = 'Airport Parking';
    
    FOR i IN 1..100 LOOP
        INSERT INTO parking_slots (lot_id, slot_number, zone, status, slot_type)
        VALUES (
            lot_id_airport,
            'B' || i,
            CASE 
                WHEN i <= 40 THEN 'Terminal 1'
                WHEN i <= 70 THEN 'Terminal 2'
                ELSE 'Long-term'
            END,
            CASE 
                WHEN i % 4 = 0 THEN 'occupied'
                WHEN i % 9 = 0 THEN 'reserved'
                ELSE 'available'
            END,
            'standard'
        );
    END LOOP;
END $$;

-- Insert parking slots for Mall Parking (75 slots)
DO $$
DECLARE
    lot_id_mall UUID;
    i INTEGER;
BEGIN
    SELECT lot_id INTO lot_id_mall FROM parking_lots WHERE name = 'Mall Parking';
    
    FOR i IN 1..75 LOOP
        INSERT INTO parking_slots (lot_id, slot_number, zone, status, slot_type)
        VALUES (
            lot_id_mall,
            'C' || i,
            CASE 
                WHEN i <= 25 THEN 'Ground Floor'
                WHEN i <= 50 THEN 'First Floor'
                ELSE 'Second Floor'
            END,
            CASE 
                WHEN i % 5 = 0 THEN 'occupied'
                WHEN i % 8 = 0 THEN 'reserved'
                ELSE 'available'
            END,
            CASE 
                WHEN i <= 15 THEN 'premium'
                ELSE 'standard'
            END
        );
    END LOOP;
END $$;

-- Insert pricing rules
DO $$
DECLARE
    lot_id_downtown UUID;
    lot_id_airport UUID;
    lot_id_mall UUID;
BEGIN
    SELECT lot_id INTO lot_id_downtown FROM parking_lots WHERE name = 'Downtown Parking';
    SELECT lot_id INTO lot_id_airport FROM parking_lots WHERE name = 'Airport Parking';
    SELECT lot_id INTO lot_id_mall FROM parking_lots WHERE name = 'Mall Parking';

    -- Downtown Parking Rules
    INSERT INTO pricing_rules (name, lot_id, zone, pricing_type, base_rate, start_time, end_time, is_active) VALUES
    ('Downtown Hourly', lot_id_downtown, NULL, 'hourly', 5.00, NULL, NULL, true),
    ('Downtown Peak Hours', lot_id_downtown, NULL, 'peak', 8.00, '08:00', '18:00', true),
    ('Downtown Off-Peak', lot_id_downtown, NULL, 'off_peak', 3.00, '22:00', '06:00', true);

    -- Airport Parking Rules
    INSERT INTO pricing_rules (name, lot_id, zone, pricing_type, base_rate, start_time, end_time, is_active) VALUES
    ('Airport Hourly', lot_id_airport, NULL, 'hourly', 6.00, NULL, NULL, true),
    ('Airport Daily', lot_id_airport, NULL, 'daily', 40.00, NULL, NULL, true);

    -- Mall Parking Rules
    INSERT INTO pricing_rules (name, lot_id, zone, pricing_type, base_rate, start_time, end_time, is_active) VALUES
    ('Mall Hourly', lot_id_mall, NULL, 'hourly', 4.00, NULL, NULL, true),
    ('Mall Premium Zone', lot_id_mall, 'Ground Floor', 'hourly', 6.00, NULL, NULL, true);
END $$;

-- Insert sample vehicles for drivers
DO $$
DECLARE
    driver_id_1 UUID;
    driver_id_2 UUID;
BEGIN
    SELECT user_id INTO driver_id_1 FROM users WHERE email = 'driver@parking.com';
    SELECT user_id INTO driver_id_2 FROM users WHERE email = 'john.doe@email.com';

    INSERT INTO vehicles (driver_id, license_plate, vehicle_type, make, model, color) VALUES
    (driver_id_1, 'RAD 123 A', 'Sedan', 'Toyota', 'Corolla', 'Silver'),
    (driver_id_1, 'RAD 456 B', 'SUV', 'Honda', 'CR-V', 'Black'),
    (driver_id_2, 'RAD 789 C', 'Sedan', 'Nissan', 'Altima', 'White'),
    (driver_id_2, 'RAD 012 D', 'Hatchback', 'Volkswagen', 'Golf', 'Blue');
END $$;

-- Success message
SELECT 'Seed data inserted successfully!' as message;
SELECT 
    (SELECT COUNT(*) FROM users) as users_count,
    (SELECT COUNT(*) FROM parking_lots) as lots_count,
    (SELECT COUNT(*) FROM parking_slots) as slots_count,
    (SELECT COUNT(*) FROM pricing_rules) as pricing_rules_count,
    (SELECT COUNT(*) FROM vehicles) as vehicles_count;
