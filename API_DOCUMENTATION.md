# API Documentation - Smart Parking Management System

## Base URL

```
Development: http://localhost:3000/api
Production: https://api.smartparking.com/api
```

## Authentication

All protected endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

---

## Endpoints

### Authentication

#### Register User
```http
POST /api/auth/register
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "full_name": "John Doe",
  "phone": "+1234567890",
  "role": "driver"
}
```

**Response:** `201 Created`
```json
{
  "user": {
    "user_id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "driver"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

#### Login
```http
POST /api/auth/login
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "user": {
    "user_id": 1,
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "driver"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

### Parking Lots

#### Get All Parking Lots
```http
GET /api/parking/lots
```

**Query Parameters:**
- `search` (optional): Search by name or location
- `status` (optional): Filter by status (active/inactive)

**Response:** `200 OK`
```json
{
  "lots": [
    {
      "lot_id": 1,
      "name": "Downtown Parking",
      "location": "123 Main St",
      "total_slots": 100,
      "available_slots": 45,
      "hourly_rate": 5.00,
      "status": "active"
    }
  ]
}
```

#### Get Parking Lot Details
```http
GET /api/parking/lots/:lotId
```

**Response:** `200 OK`
```json
{
  "lot_id": 1,
  "name": "Downtown Parking",
  "location": "123 Main St",
  "total_slots": 100,
  "available_slots": 45,
  "hourly_rate": 5.00,
  "operating_hours": "24/7",
  "amenities": ["Security", "EV Charging"],
  "status": "active"
}
```

#### Get Parking Slots
```http
GET /api/parking/lots/:lotId/slots
```

**Response:** `200 OK`
```json
{
  "slots": [
    {
      "slot_id": 1,
      "slot_number": "A1",
      "zone": "A",
      "status": "available",
      "slot_type": "regular"
    },
    {
      "slot_id": 2,
      "slot_number": "A2",
      "zone": "A",
      "status": "occupied",
      "slot_type": "regular"
    }
  ]
}
```

---

### Reservations

#### Create Reservation
```http
POST /api/reservations
```
**Protected:** Requires authentication

**Request Body:**
```json
{
  "slot_id": 5,
  "vehicle_plate": "ABC123",
  "start_time": "2024-12-17T10:00:00Z",
  "end_time": "2024-12-17T14:00:00Z"
}
```

**Response:** `201 Created`
```json
{
  "reservation": {
    "reservation_id": 1,
    "slot_id": 5,
    "user_id": 1,
    "vehicle_plate": "ABC123",
    "start_time": "2024-12-17T10:00:00Z",
    "end_time": "2024-12-17T14:00:00Z",
    "status": "pending",
    "total_amount": 20.00
  }
}
```

#### Get User Reservations
```http
GET /api/reservations
```
**Protected:** Requires authentication

**Query Parameters:**
- `status` (optional): Filter by status (pending/confirmed/completed/cancelled)

**Response:** `200 OK`
```json
{
  "reservations": [
    {
      "reservation_id": 1,
      "slot_number": "A5",
      "lot_name": "Downtown Parking",
      "start_time": "2024-12-17T10:00:00Z",
      "end_time": "2024-12-17T14:00:00Z",
      "status": "confirmed",
      "total_amount": 20.00
    }
  ]
}
```

#### Cancel Reservation
```http
DELETE /api/reservations/:reservationId
```
**Protected:** Requires authentication

**Response:** `200 OK`
```json
{
  "message": "Reservation cancelled successfully"
}
```

---

### Payments

#### Create Payment
```http
POST /api/payments
```
**Protected:** Requires authentication

**Request Body:**
```json
{
  "reservation_id": 1,
  "payment_method": "momo",
  "phone_number": "+250788123456"
}
```

**Response:** `201 Created`
```json
{
  "payment": {
    "payment_id": 1,
    "reservation_id": 1,
    "amount": 20.00,
    "payment_method": "momo",
    "status": "completed",
    "qr_code": "data:image/png;base64,iVBORw0KGgoAAAANS..."
  }
}
```

#### Get Payment History
```http
GET /api/payments
```
**Protected:** Requires authentication

**Response:** `200 OK`
```json
{
  "payments": [
    {
      "payment_id": 1,
      "reservation_id": 1,
      "amount": 20.00,
      "payment_method": "momo",
      "status": "completed",
      "payment_date": "2024-12-17T09:30:00Z"
    }
  ]
}
```

#### Get Payment Statistics (Admin/Manager)
```http
GET /api/payments/stats
```
**Protected:** Requires admin/manager role

**Query Parameters:**
- `period` (optional): daily/weekly/monthly

**Response:** `200 OK`
```json
{
  "total_revenue": 5000.00,
  "total_transactions": 150,
  "payment_methods": {
    "momo": 3000.00,
    "card": 1500.00,
    "cash": 500.00
  },
  "period": "monthly"
}
```

---

### Vehicles

#### Add Vehicle
```http
POST /api/vehicles
```
**Protected:** Requires authentication

**Request Body:**
```json
{
  "plate_number": "ABC123",
  "make": "Toyota",
  "model": "Camry",
  "color": "Blue"
}
```

**Response:** `201 Created`
```json
{
  "vehicle": {
    "vehicle_id": 1,
    "plate_number": "ABC123",
    "make": "Toyota",
    "model": "Camry",
    "color": "Blue"
  }
}
```

#### Get User Vehicles
```http
GET /api/vehicles
```
**Protected:** Requires authentication

**Response:** `200 OK`
```json
{
  "vehicles": [
    {
      "vehicle_id": 1,
      "plate_number": "ABC123",
      "make": "Toyota",
      "model": "Camry",
      "color": "Blue"
    }
  ]
}
```

---

### Reports (Admin/Manager)

#### Get Occupancy Report
```http
GET /api/reports/occupancy
```
**Protected:** Requires admin/manager role

**Query Parameters:**
- `lot_id` (optional): Filter by parking lot
- `start_date` (optional): Start date
- `end_date` (optional): End date

**Response:** `200 OK`
```json
{
  "occupancy_rate": 75.5,
  "total_slots": 100,
  "occupied_slots": 75,
  "available_slots": 25,
  "peak_hours": ["09:00", "17:00"]
}
```

#### Get Revenue Report
```http
GET /api/reports/revenue
```
**Protected:** Requires admin/manager role

**Response:** `200 OK`
```json
{
  "total_revenue": 10000.00,
  "daily_revenue": 500.00,
  "monthly_revenue": 15000.00,
  "top_lots": [
    {
      "lot_name": "Downtown Parking",
      "revenue": 5000.00
    }
  ]
}
```

---

### Notifications

#### Get User Notifications
```http
GET /api/notifications
```
**Protected:** Requires authentication

**Response:** `200 OK`
```json
{
  "notifications": [
    {
      "notification_id": 1,
      "type": "booking_confirmed",
      "message": "Your booking for slot A5 is confirmed",
      "is_read": false,
      "created_at": "2024-12-17T09:00:00Z"
    }
  ]
}
```

#### Mark Notification as Read
```http
PUT /api/notifications/:notificationId/read
```
**Protected:** Requires authentication

**Response:** `200 OK`
```json
{
  "message": "Notification marked as read"
}
```

---

## WebSocket Events

### Connection
```javascript
const socket = io('http://localhost:3000');
```

### Events

#### Slot Update
```javascript
socket.on('slot_update', (data) => {
  console.log(data);
  // {
  //   slot_id: 5,
  //   slot_number: "A5",
  //   status: "occupied",
  //   updated_at: "2024-12-17T10:00:00Z"
  // }
});
```

#### Booking Notification
```javascript
socket.on('booking_notification', (data) => {
  console.log(data);
  // {
  //   reservation_id: 1,
  //   message: "Your booking is confirmed",
  //   type: "success"
  // }
});
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Invalid request parameters",
  "details": ["email is required", "password must be at least 6 characters"]
}
```

### 401 Unauthorized
```json
{
  "error": "Authentication required"
}
```

### 403 Forbidden
```json
{
  "error": "Insufficient permissions"
}
```

### 404 Not Found
```json
{
  "error": "Resource not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Internal server error",
  "message": "An unexpected error occurred"
}
```

---

## Rate Limiting

- **Limit:** 100 requests per 15 minutes per IP
- **Headers:**
  - `X-RateLimit-Limit`: Maximum requests allowed
  - `X-RateLimit-Remaining`: Remaining requests
  - `X-RateLimit-Reset`: Time when limit resets

---

## Testing

### Using cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"driver@parking.com","password":"driver123"}'

# Get parking lots (with token)
curl -X GET http://localhost:3000/api/parking/lots \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using Postman

Import the Postman collection: [Download Collection](./postman_collection.json)
