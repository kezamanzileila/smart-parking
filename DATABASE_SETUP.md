# Database Setup Guide - Using pgAdmin

## Prerequisites
- pgAdmin 4 installed
- PostgreSQL server running

## Step-by-Step Instructions

### 1. Open pgAdmin
- Launch pgAdmin 4 from your Start menu
- Connect to your PostgreSQL server (usually localhost)

### 2. Create Database

1. **Right-click on "Databases"** in the left sidebar
2. Select **"Create" > "Database..."**
3. In the dialog:
   - **Database name:** `smart_parking`
   - **Owner:** postgres (or your username)
   - Click **"Save"**

### 3. Run Schema Migration

1. **Expand the "smart_parking" database** in the left sidebar
2. **Right-click on "smart_parking"**
3. Select **"Query Tool"**
4. **Copy the entire contents** from: `backend/migrations/001_initial_schema.sql`
5. **Paste into the Query Tool**
6. Click the **"Execute/Run"** button (▶️ icon) or press **F5**
7. You should see: "Query returned successfully"

### 4. Run Seed Data (Optional but Recommended)

1. In the same **Query Tool** (or open a new one)
2. **Copy the entire contents** from: `backend/seeds/001_seed_data.sql`
3. **Paste into the Query Tool**
4. Click the **"Execute/Run"** button (▶️ icon) or press **F5**
5. You should see success messages and counts of inserted records

### 5. Verify Database Setup

Run this query in the Query Tool to verify:

```sql
-- Check tables
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Check user count
SELECT COUNT(*) as user_count FROM users;

-- Check parking lots
SELECT COUNT(*) as lot_count FROM parking_lots;

-- Check parking slots
SELECT COUNT(*) as slot_count FROM parking_slots;
```

You should see:
- 8 tables (users, vehicles, parking_lots, parking_slots, pricing_rules, reservations, payments, audit_logs)
- 5 users
- 3 parking lots
- 225 parking slots (50 + 100 + 75)

## Alternative: Manual SQL Execution

If you prefer to run SQL files directly:

1. In pgAdmin, right-click on **"smart_parking" database**
2. Select **"PSQL Tool"** (opens a terminal)
3. Run:
   ```sql
   \i 'C:/Users/kezal/Desktop/Smart parking/backend/migrations/001_initial_schema.sql'
   \i 'C:/Users/kezal/Desktop/Smart parking/backend/seeds/001_seed_data.sql'
   ```

## Troubleshooting

### Issue: "relation already exists"
- The table was already created. You can either:
  - Drop the database and recreate it
  - Or skip to the seed data step

### Issue: Password errors in seed data
The seed file uses placeholder password hashes. To create proper hashes:

1. Start the backend server first:
   ```bash
   cd backend
   npm install
   npm run dev
   ```

2. Use the registration endpoint to create users with proper passwords

3. Or manually hash passwords using bcrypt

## Next Steps

After database setup is complete:

1. **Configure Backend:**
   - Open `backend/.env.example`
   - Update `DB_PASSWORD` with your PostgreSQL password
   - Save as `backend/.env`

2. **Start Backend:**
   ```bash
   cd backend
   npm install
   npm run dev
   ```

3. **Start Frontend:**
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

## Demo Accounts (After Seed Data)

- **Admin:** admin@parking.com / admin123
- **Manager:** manager@parking.com / manager123
- **Driver:** driver@parking.com / driver123

Note: The seed data includes pre-hashed passwords. If they don't work, you'll need to register new users through the application.
