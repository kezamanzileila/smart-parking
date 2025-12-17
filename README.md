# 🅿️ Smart Parking Management System

A comprehensive, real-time parking management system built with Node.js, Express, PostgreSQL, React, and Socket.io.

## 🌟 Features

### Core Functionality
- **Real-time Occupancy Visualization** - Live updates of parking slot availability
- **Reservation System** - Book parking slots in advance with conflict detection
- **Dynamic Pricing** - Configurable pricing rules based on time, zone, and demand
- **Payment Integration** - MTN MoMo and PayPal support (simulated for development)
- **Multi-role Access** - Admin, Manager, and Driver interfaces
- **WebSocket Communication** - Instant updates across all connected clients

### User Roles

#### 🚗 Driver
- View real-time parking availability
- Make and manage reservations
- Manage multiple vehicles
- View parking history
- Process payments
- Receive session expiry notifications

#### 👔 Manager
- Real-time occupancy monitoring
- Manual check-in/check-out (IoT simulation)
- View and manage active reservations
- Configure pricing rules
- Generate occupancy reports
- Revenue summaries

#### 🔧 Admin
- Full system configuration
- User management (CRUD)
- Parking lot configuration
- Financial reconciliation
- Audit logs
- System-wide settings

## 🏗️ Architecture

```
┌─────────────┐         ┌──────────────┐         ┌──────────────┐
│   React     │◄───────►│   Node.js    │◄───────►│  PostgreSQL  │
│  Frontend   │ HTTP/WS │   Express    │   SQL   │   Database   │
│  (Port 5173)│         │  (Port 5000) │         │  (Port 5432) │
└─────────────┘         └──────────────┘         └──────────────┘
      │                        │
      │                        │
      └────────Socket.io───────┘
         Real-time Updates
```

## 📋 Prerequisites

- **Node.js** v18 or higher
- **PostgreSQL** v14 or higher
- **npm** or **yarn**

## 🚀 Quick Start

### 1. Clone the Repository

```bash
cd "Smart parking"
```

### 2. Backend Setup

```bash
cd backend
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Create database
psql -U postgres -c "CREATE DATABASE smart_parking;"

# Run migrations
psql -U postgres -d smart_parking -f migrations/001_initial_schema.sql

# Start backend server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Frontend Setup

```bash
cd frontend
npm install

# Configure environment
cp .env.example .env

# Start frontend
npm run dev
```

Frontend will run on `http://localhost:5173`

## 📁 Project Structure

```
Smart parking/
├── backend/                    # Node.js/Express API
│   ├── src/
│   │   ├── config/            # Database configuration
│   │   ├── middleware/        # Auth, validation, error handling
│   │   ├── routes/            # API endpoints
│   │   ├── services/          # Business logic (pricing, WebSocket)
│   │   └── server.js          # Entry point
│   ├── migrations/            # Database schema
│   └── package.json
│
└── frontend/                   # React application
    ├── src/
    │   ├── components/        # Reusable components
    │   ├── pages/             # Page components
    │   ├── contexts/          # React contexts
    │   ├── services/          # API service
    │   ├── styles/            # Design system
    │   └── App.jsx
    └── package.json
```

## 🗄️ Database Schema

- **users** - Authentication and profiles
- **vehicles** - Driver vehicles
- **parking_lots** - Parking facilities
- **parking_slots** - Individual spaces
- **pricing_rules** - Dynamic pricing
- **reservations** - Booking records
- **payments** - Transaction logs
- **audit_logs** - System actions

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login
- `GET /api/auth/profile` - Get profile

### Parking
- `GET /api/parking/lots` - List lots
- `GET /api/parking/lots/:id/slots` - Get slots
- `PUT /api/parking/slots/:id/status` - Update status (Manager)

### Reservations
- `POST /api/reservations` - Create reservation
- `GET /api/reservations/active` - Active reservations
- `PUT /api/reservations/:id/cancel` - Cancel

### Payments
- `POST /api/payments/initiate` - Start payment
- `GET /api/payments/history` - Payment history

## 🎨 Design System

The frontend features a modern, premium design with:

- **Vibrant Gradients** - Eye-catching color schemes
- **Glassmorphism** - Frosted glass effects
- **Dark Theme** - Modern dark mode
- **Smooth Animations** - Micro-interactions
- **Responsive Layout** - Mobile-first design

## 🔄 Real-Time Updates

WebSocket events:
- `slot_update` - Slot status changed
- `reservation_update` - Reservation created/updated
- `payment_update` - Payment processed
- `notification` - User notifications
- `occupancy_update` - Statistics updated

## 💳 Payment Integration

The system supports (simulated for development):
- **MTN MoMo** - Mobile money payments
- **PayPal** - Online payments
- **Cash** - On-site payments

## 🧪 Testing

### Demo Accounts

**Admin:**
- Email: `admin@parking.com`
- Password: `admin123`

**Manager:**
- Email: `manager@parking.com`
- Password: `manager123`

**Driver:**
- Email: `driver@parking.com`
- Password: `driver123`

## 📊 Features Roadmap

### Phase 1 ✅
- [x] Authentication & Authorization
- [x] Database Schema
- [x] Real-time WebSocket
- [x] Basic UI/UX

### Phase 2 ✅
- [x] Parking Management
- [x] Reservation System
- [x] Payment Integration
- [x] Role-based Dashboards

### Phase 3 (Future)
- [ ] Mobile App (React Native)
- [ ] IoT Sensor Integration
- [ ] Advanced Analytics
- [ ] Email/SMS Notifications
- [ ] Multi-language Support

## 🛠️ Technologies

### Backend
- Node.js & Express.js
- PostgreSQL
- Socket.io
- JWT Authentication
- bcrypt

### Frontend
- React 18
- Vite
- Socket.io Client
- Axios
- React Router
- React Hot Toast

## 📝 License

MIT

## 👥 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📧 Support

For issues and questions, please open an issue on GitHub.

---

Built with ❤️ for efficient parking management
