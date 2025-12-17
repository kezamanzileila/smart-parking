# Smart Parking System - Backend

Backend API for the Smart Parking Management System built with Node.js, Express, PostgreSQL, and Socket.io.

## Features

- 🔐 JWT-based authentication with role-based access control (Admin, Manager, Driver)
- 🅿️ Real-time parking slot management
- 📅 Reservation system with conflict detection
- 💳 Payment integration (MTN MoMo & PayPal - simulated)
- 🔌 WebSocket support for real-time updates
- 📊 Dynamic pricing engine
- 📝 Audit logging
- 🚗 Vehicle management

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL (v14 or higher)
- npm or yarn

## Installation

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env` and configure your database and other settings:
   ```
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=smart_parking
   DB_USER=postgres
   DB_PASSWORD=your_password
   JWT_SECRET=your_secret_key
   ```

3. **Create database:**
   ```bash
   # Connect to PostgreSQL
   psql -U postgres
   
   # Create database
   CREATE DATABASE smart_parking;
   \q
   ```

4. **Run migrations:**
   ```bash
   psql -U postgres -d smart_parking -f migrations/001_initial_schema.sql
   ```

## Running the Server

**Development mode (with auto-reload):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get current user profile
- `PUT /api/auth/profile` - Update user profile

### Parking Management
- `GET /api/parking/lots` - Get all parking lots
- `GET /api/parking/lots/:id` - Get specific lot
- `POST /api/parking/lots` - Create parking lot (Admin only)
- `GET /api/parking/lots/:id/slots` - Get slots for a lot
- `POST /api/parking/slots` - Create parking slot (Admin/Manager)
- `PUT /api/parking/slots/:id/status` - Update slot status (Manager)
- `GET /api/parking/lots/:id/occupancy` - Get occupancy statistics

### Reservations
- `POST /api/reservations` - Create reservation
- `GET /api/reservations/active` - Get active reservations
- `GET /api/reservations/history` - Get reservation history
- `PUT /api/reservations/:id/cancel` - Cancel reservation
- `PUT /api/reservations/:id/extend` - Extend reservation

### Payments
- `POST /api/payments/initiate` - Initiate payment
- `POST /api/payments/webhook/mtn` - MTN MoMo webhook
- `POST /api/payments/webhook/paypal` - PayPal webhook
- `GET /api/payments/history` - Get payment history
- `GET /api/payments/stats` - Get payment statistics (Manager/Admin)

### Vehicles
- `GET /api/vehicles` - Get user's vehicles
- `POST /api/vehicles` - Add new vehicle
- `PUT /api/vehicles/:id` - Update vehicle
- `DELETE /api/vehicles/:id` - Delete vehicle

## WebSocket Events

### Client → Server
- `join` - Join room based on user role and ID

### Server → Client
- `slot_update` - Slot status changed
- `reservation_update` - Reservation created/updated/cancelled
- `payment_update` - Payment status changed
- `notification` - User notification
- `occupancy_update` - Occupancy statistics updated

## Database Schema

The database includes the following tables:
- `users` - User accounts and authentication
- `vehicles` - Driver vehicles
- `parking_lots` - Parking facilities
- `parking_slots` - Individual parking spaces
- `pricing_rules` - Dynamic pricing configuration
- `reservations` - Booking records
- `payments` - Transaction logs
- `audit_logs` - System action tracking

## Project Structure

```
backend/
├── src/
│   ├── config/
│   │   └── database.js          # Database configuration
│   ├── middleware/
│   │   ├── auth.js              # Authentication & authorization
│   │   ├── errorHandler.js      # Error handling
│   │   └── validation.js        # Input validation
│   ├── routes/
│   │   ├── auth.js              # Authentication routes
│   │   ├── parking.js           # Parking management routes
│   │   ├── reservations.js      # Reservation routes
│   │   ├── payments.js          # Payment routes
│   │   └── vehicles.js          # Vehicle routes
│   ├── services/
│   │   ├── socketService.js     # WebSocket service
│   │   └── pricingService.js    # Pricing calculation
│   └── server.js                # Main application entry
├── migrations/
│   └── 001_initial_schema.sql   # Database schema
├── .env.example                 # Environment template
├── package.json
└── README.md
```

## Development

### Adding New Routes
1. Create route file in `src/routes/`
2. Import and mount in `src/server.js`
3. Add authentication/authorization middleware as needed

### Database Migrations
1. Create new SQL file in `migrations/`
2. Run migration: `psql -U postgres -d smart_parking -f migrations/your_migration.sql`

## Testing

```bash
npm test
```

## License

MIT
