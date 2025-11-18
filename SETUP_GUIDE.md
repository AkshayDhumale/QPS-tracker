# QPScal - QPS Resource Estimator

A full-stack application for estimating resource requirements (CPU, RAM, SSD) based on QPS (Queries Per Second) scaling needs.

## Architecture

- **Frontend**: Next.js 15 with React, TypeScript, and Tailwind CSS
- **Backend**: Express.js with TypeScript, Prisma ORM
- **Database**: PostgreSQL 16
- **Deployment**: Docker & Docker Compose

## Features

- **QPS Calculation**: Calculate resource scaling based on current and target QPS
- **Service Management**: Add/remove services with current resource allocations
- **Profile Management**: Save, load, and delete resource configuration profiles
- **Resource Breakdown**: Detailed per-service and total resource requirements
- **Persistent Storage**: All profiles stored in PostgreSQL database
- **Responsive UI**: Works on desktop and mobile devices

## Quick Start with Docker

### Prerequisites

- Docker
- Docker Compose

### Setup

1. **Clone the repository**
   ```bash
   cd /workspaces/QPS-tracker
   ```

2. **Create environment file** (optional - uses defaults if not provided)
   ```bash
   cp .env.example .env
   ```

3. **Start all services with Docker Compose**
   ```bash
   docker-compose up --build
   ```

   This will start:
   - PostgreSQL database on port 5432
   - Backend API on port 3000
   - Frontend on port 9002

4. **Access the application**
   - Frontend: http://localhost:9002
   - Backend API: http://localhost:3000
   - Health check: http://localhost:3000/health

### Stop Services

```bash
docker-compose down
```

To stop and remove database volumes:

```bash
docker-compose down -v
```

## Environment Variables

### Root `.env` (Docker Compose)

```
DB_USER=qpsuser
DB_PASSWORD=qpspassword
DB_NAME=qpsdb
DB_PORT=5432
NODE_ENV=development
BACKEND_PORT=3000
FRONTEND_PORT=9002
```

### Backend `backend/.env`

```
DATABASE_URL="postgresql://qpsuser:qpspassword@postgres:5432/qpsdb"
NODE_ENV=development
PORT=3000
```

### Frontend `.env`

```
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

## Local Development (Without Docker)

### Backend Setup

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Set up PostgreSQL**
   - Ensure PostgreSQL is running locally on port 5432
   - Create a database named `qpsdb`
   - Update `DATABASE_URL` in `backend/.env`

3. **Run Prisma migrations**
   ```bash
   npm run db:push
   ```

4. **Start backend development server**
   ```bash
   npm run dev
   ```

   Backend will run on http://localhost:3000

### Frontend Setup

1. **Install dependencies** (from root)
   ```bash
   npm install
   ```

2. **Set environment variables**
   - Update `NEXT_PUBLIC_API_URL` in `.env` to `http://localhost:3000/api`

3. **Start frontend development server**
   ```bash
   npm run dev
   ```

   Frontend will run on http://localhost:9002

## API Documentation

### Profiles Endpoints

#### Get All Profiles
```
GET /api/profiles
```

Response:
```json
[
  {
    "id": 1,
    "name": "Production",
    "currentQps": 100,
    "targetQps": 1000,
    "services": [
      {
        "id": 1,
        "name": "Auth Service",
        "cpu": 2,
        "ram": 4,
        "ssd": 10
      }
    ],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
]
```

#### Get Profile by Name
```
GET /api/profiles/:name
```

#### Create Profile
```
POST /api/profiles
Content-Type: application/json

{
  "name": "Production",
  "currentQps": 100,
  "targetQps": 1000,
  "services": [
    {
      "name": "Auth Service",
      "cpu": 2,
      "ram": 4,
      "ssd": 10
    }
  ]
}
```

#### Update Profile
```
PUT /api/profiles/:name
Content-Type: application/json

{
  "currentQps": 150,
  "targetQps": 2000,
  "services": [...]
}
```

#### Delete Profile
```
DELETE /api/profiles/:name
```

### Calculations Endpoint

#### Calculate Required Resources
```
POST /api/calculations
Content-Type: application/json

{
  "currentQps": 100,
  "targetQps": 1000,
  "services": [
    {
      "name": "Auth Service",
      "cpu": 2,
      "ram": 4,
      "ssd": 10
    }
  ]
}
```

Response:
```json
{
  "scalingFactor": 10,
  "results": [
    {
      "serviceName": "Auth Service",
      "currentCpu": 2,
      "currentRam": 4,
      "currentSsd": 10,
      "requiredCpu": 20,
      "requiredRam": 40,
      "requiredSsd": 100,
      "scalingFactor": 10
    }
  ],
  "summary": {
    "currentTotal": { "cpu": 2, "ram": 4, "ssd": 10 },
    "requiredTotal": { "cpu": 20, "ram": 40, "ssd": 100 }
  }
}
```

## Database Schema

### Profile Table
- `id` (INT): Primary key, auto-increment
- `name` (VARCHAR): Unique profile name
- `currentQps` (INT): Current QPS value
- `targetQps` (INT): Target QPS value
- `createdAt` (TIMESTAMP): Creation timestamp
- `updatedAt` (TIMESTAMP): Last update timestamp

### Service Table
- `id` (INT): Primary key, auto-increment
- `name` (VARCHAR): Service name
- `cpu` (FLOAT): CPU cores
- `ram` (FLOAT): RAM in GB
- `ssd` (FLOAT): SSD in GB
- `profileId` (INT): Foreign key to Profile
- `createdAt` (TIMESTAMP): Creation timestamp
- `updatedAt` (TIMESTAMP): Last update timestamp

## Project Structure

```
QPS-tracker/
├── backend/                    # Express.js backend
│   ├── src/
│   │   ├── index.ts           # Main server file
│   │   ├── routes/
│   │   │   ├── profiles.ts    # Profile API routes
│   │   │   └── calculations.ts # Calculation API routes
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   ├── Dockerfile             # Backend Docker image
│   ├── package.json
│   ├── tsconfig.json
│   └── .env
│
├── src/                        # Next.js frontend
│   ├── app/
│   │   ├── page.tsx           # Main page
│   │   ├── layout.tsx         # Root layout
│   │   └── globals.css        # Global styles
│   ├── components/            # React components
│   ├── lib/
│   │   └── api.ts             # API client utilities
│   └── hooks/                 # Custom React hooks
│
├── docker-compose.yml         # Docker Compose configuration
├── Dockerfile                 # Frontend Docker image
├── package.json               # Frontend dependencies
├── .env                       # Environment configuration
├── .env.example              # Example environment file
└── README.md                 # This file
```

## Troubleshooting

### Docker Issues

**Port already in use**
```bash
# Change port in docker-compose.yml or use environment variables
docker-compose down
docker-compose up --build -e BACKEND_PORT=3001 -e FRONTEND_PORT=9003
```

**Database connection error**
- Ensure PostgreSQL container is running: `docker-compose ps`
- Check logs: `docker-compose logs postgres`
- Verify database credentials in `.env`

**Backend can't connect to frontend API**
- Frontend API URL should use service name in Docker: `http://backend:3000/api`
- Check `NEXT_PUBLIC_API_URL` in `.env`

### Backend Issues

**Prisma client not found**
```bash
cd backend
npm run prisma:generate
npm run build
```

**Database migrations failing**
```bash
cd backend
npm run db:push
```

## Development Commands

### Backend

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start

# Database
npm run db:push        # Push schema changes
npm run db:migrate     # Run migrations
npm run db:studio      # Open Prisma Studio
npm run prisma:generate # Generate Prisma client
```

### Frontend

```bash
# Development
npm run dev

# Build
npm run build

# Production
npm start

# Linting
npm run lint

# Type checking
npm run typecheck
```

## Testing

### Test Backend API

```bash
# Health check
curl http://localhost:3000/health

# Get all profiles
curl http://localhost:3000/api/profiles

# Create a profile
curl -X POST http://localhost:3000/api/profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test",
    "currentQps": 100,
    "targetQps": 1000,
    "services": [{"name": "API", "cpu": 2, "ram": 4, "ssd": 10}]
  }'

# Calculate resources
curl -X POST http://localhost:3000/api/calculations \
  -H "Content-Type: application/json" \
  -d '{
    "currentQps": 100,
    "targetQps": 1000,
    "services": [{"name": "API", "cpu": 2, "ram": 4, "ssd": 10}]
  }'
```

## Production Deployment

For production deployment:

1. **Update environment variables**
   - Set `NODE_ENV=production`
   - Use strong database credentials
   - Configure `NEXT_PUBLIC_API_URL` for production domain

2. **Build images**
   ```bash
   docker-compose build
   ```

3. **Use production optimizations**
   - Enable HTTPS
   - Use environment-specific configurations
   - Set up proper logging and monitoring

## License

MIT

## Support

For issues or questions, please open an issue on GitHub.
