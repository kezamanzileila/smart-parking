# Deployment Guide - Smart Parking Management System

## Prerequisites

- Docker and Docker Compose installed
- Node.js 18+ (for local development)
- PostgreSQL 15+ (for local development without Docker)
- Git

---

## Docker Deployment (Recommended)

### 1. Clone the Repository

```bash
git clone https://github.com/yourusername/smart-parking.git
cd smart-parking
```

### 2. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Database
DB_NAME=parking_system
DB_USER=postgres
DB_PASSWORD=your_secure_password_here
DB_PORT=5432

# Backend
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=7d
BACKEND_PORT=3000

# Frontend
FRONTEND_PORT=80
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

### 3. Build and Start Services

```bash
# Build images
docker-compose build

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Check service status
docker-compose ps
```

### 4. Verify Deployment

- **Frontend**: http://localhost:80
- **Backend API**: http://localhost:3000/api/status
- **Health Check**: http://localhost:3000/health

### 5. Stop Services

```bash
# Stop services
docker-compose down

# Stop and remove volumes (reset database)
docker-compose down -v
```

---

## Local Development Setup

### Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Run migrations
npm run migrate

# Seed database (optional)
npm run seed

# Start development server
npm run dev
```

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with backend URL

# Start development server
npm run dev
```

---

## Production Deployment

### Using Docker on VPS/Cloud

1. **Prepare Server**
   ```bash
   # Install Docker
   curl -fsSL https://get.docker.com -o get-docker.sh
   sh get-docker.sh
   
   # Install Docker Compose
   sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
   sudo chmod +x /usr/local/bin/docker-compose
   ```

2. **Deploy Application**
   ```bash
   # Clone repository
   git clone https://github.com/yourusername/smart-parking.git
   cd smart-parking
   
   # Set production environment
   cp .env.example .env
   # Edit .env with production values
   
   # Build and start
   docker-compose up -d
   ```

3. **Setup Nginx Reverse Proxy** (Optional)
   ```nginx
   server {
       listen 80;
       server_name yourdomain.com;
       
       location / {
           proxy_pass http://localhost:80;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
       
       location /api {
           proxy_pass http://localhost:3000;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
       
       location /socket.io {
           proxy_pass http://localhost:3000;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
       }
   }
   ```

4. **Setup SSL with Let's Encrypt**
   ```bash
   sudo apt install certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   ```

---

## Database Management

### Backup Database

```bash
# Using Docker
docker-compose exec database pg_dump -U postgres parking_system > backup.sql

# Restore
docker-compose exec -T database psql -U postgres parking_system < backup.sql
```

### Run Migrations

```bash
# Inside backend container
docker-compose exec backend npm run migrate

# Or locally
cd backend && npm run migrate
```

---

## Monitoring & Logs

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f database
```

### Health Checks

```bash
# Backend health
curl http://localhost:3000/health

# Detailed status
curl http://localhost:3000/api/status
```

---

## Troubleshooting

### Database Connection Issues

```bash
# Check database is running
docker-compose ps database

# View database logs
docker-compose logs database

# Restart database
docker-compose restart database
```

### Backend Not Starting

```bash
# Check logs
docker-compose logs backend

# Rebuild backend
docker-compose build backend
docker-compose up -d backend
```

### Frontend Build Errors

```bash
# Rebuild frontend
docker-compose build frontend
docker-compose up -d frontend
```

---

## Scaling

### Scale Backend Service

```bash
# Run multiple backend instances
docker-compose up -d --scale backend=3
```

### Load Balancing

Use Nginx or HAProxy to distribute traffic across multiple backend instances.

---

## Security Checklist

- [ ] Change default passwords in `.env`
- [ ] Use strong JWT secret
- [ ] Enable HTTPS/SSL
- [ ] Configure firewall rules
- [ ] Regular security updates
- [ ] Database backups
- [ ] Monitor logs for suspicious activity
- [ ] Implement rate limiting
- [ ] Use environment-specific configurations

---

## Maintenance

### Update Application

```bash
# Pull latest changes
git pull origin main

# Rebuild and restart
docker-compose build
docker-compose up -d
```

### Database Maintenance

```bash
# Vacuum database
docker-compose exec database psql -U postgres -d parking_system -c "VACUUM ANALYZE;"
```

---

## Support

For issues and questions:
- GitHub Issues: https://github.com/yourusername/smart-parking/issues
- Email: support@smartparking.com
