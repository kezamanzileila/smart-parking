# Smart Parking System - Frontend

React frontend for the Smart Parking Management System with real-time updates and modern UI.

## Features

- 🎨 Modern, premium UI with glassmorphism and gradients
- 🔐 Role-based authentication (Admin, Manager, Driver)
- 🔌 Real-time updates via WebSocket
- 📱 Responsive design
- 🅿️ Interactive parking map
- 📊 Dashboard analytics
- 💳 Payment integration interface

## Prerequisites

- Node.js (v18 or higher)
- npm or yarn

## Installation

1. **Install dependencies:**
   ```bash
   cd frontend
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.example .env
   ```
   
   Edit `.env`:
   ```
   VITE_API_URL=http://localhost:5000
   VITE_SOCKET_URL=http://localhost:5000
   ```

## Running the Application

**Development mode:**
```bash
npm run dev
```

The application will start on `http://localhost:5173`

**Build for production:**
```bash
npm run build
```

**Preview production build:**
```bash
npm run preview
```

## Project Structure

```
frontend/
├── src/
│   ├── components/
│   │   ├── ProtectedRoute.jsx    # Route protection
│   │   └── ParkingMap.jsx        # Interactive parking map
│   ├── contexts/
│   │   ├── AuthContext.jsx       # Authentication state
│   │   └── SocketContext.jsx     # WebSocket connection
│   ├── pages/
│   │   ├── Login.jsx             # Login page
│   │   ├── Register.jsx          # Registration page
│   │   ├── DriverDashboard.jsx   # Driver interface
│   │   ├── ManagerDashboard.jsx  # Manager interface
│   │   └── AdminDashboard.jsx    # Admin interface
│   ├── services/
│   │   └── api.js                # API service layer
│   ├── styles/
│   │   └── index.css             # Global styles & design system
│   ├── App.jsx                   # Main app component
│   └── main.jsx                  # Entry point
├── index.html
├── vite.config.js
└── package.json
```

## User Roles

### Driver
- View available parking slots in real-time
- Make reservations
- Manage vehicles
- View parking history
- Process payments

### Manager
- Monitor occupancy in real-time
- Manual check-in/check-out (simulating IoT sensors)
- View active reservations
- Override slot status
- Access basic reports

### Admin
- Full system configuration
- User management
- Parking lot configuration
- Financial reports
- Audit logs
- System-wide settings

## Design System

The application uses a comprehensive design system with:

- **Color Palette**: Vibrant gradients and solid colors
- **Glassmorphism**: Frosted glass effect for cards
- **Dark Theme**: Modern dark mode by default
- **Typography**: Inter font family
- **Animations**: Smooth transitions and micro-interactions
- **Responsive**: Mobile-first approach

### CSS Variables

All design tokens are defined as CSS custom properties in `src/styles/index.css`:

```css
--primary-gradient: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
--success-gradient: linear-gradient(135deg, #4facfe 0%, #00f2fe 100%);
--glass-bg: rgba(255, 255, 255, 0.05);
--glass-border: rgba(255, 255, 255, 0.1);
```

## Real-Time Features

The application uses Socket.io for real-time updates:

- Slot status changes
- Reservation updates
- Payment confirmations
- Occupancy statistics
- Notifications

## API Integration

All API calls are handled through the centralized API service (`src/services/api.js`) with:

- Automatic token injection
- Error handling
- Request/response interceptors

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

MIT
