# QPScal - QPS Resource Estimator

A full-stack web application for calculating resource requirements based on QPS (Queries Per Second) scaling.

## Quick Start

### With Docker (Recommended)

```bash
# One command to start everything
docker-compose up --build

# Or use the helper script
bash docker-up.sh
```

Then open: **http://localhost:9002**

### Without Docker (Local Development)

**Backend Setup:**
```bash
cd backend
npm install
npm run db:push  # Initialize database
npm run dev      # Start backend on :3000
```

**Frontend Setup** (in another terminal):
```bash
npm install
npm run dev      # Start frontend on :9002
```

## Features

✨ **Calculate Resource Scaling**
- Input current and target QPS
- Specify services and their current resource usage
- Get calculated required resources instantly

💾 **Save & Load Configurations**
- Save resource profiles
- Load previously saved configurations
- Delete unused profiles
- All stored in PostgreSQL

📊 **Detailed Analytics**
- Per-service resource breakdown
- Total resource requirements
- Scaling factor analysis
- Resource comparison (current vs required)

## Technology Stack

- **Frontend**: Next.js 15, React 18, TypeScript, Tailwind CSS
- **Backend**: Express.js, TypeScript, Prisma ORM
- **Database**: PostgreSQL 16
- **DevOps**: Docker & Docker Compose

## Architecture

```
┌─────────────┐
│   Browser   │
│ (Frontend)  │
└──────┬──────┘
       │ HTTP
       ▼
┌─────────────────────────┐
│   Docker Network        │
├─────────────────────────┤
│  Frontend Service       │
│  (Next.js - Port 3000)  │
│        ▲                │
│        │                │
│        └────────┬───────┤
│                 │       │
│        ┌────────▼────┐  │
│        │  Backend    │  │
│        │ (Express)   │  │
│        │ Port 3000   │  │
│        └────────┬────┘  │
│                 │       │
│         ┌──────▼──────┐ │
│         │ PostgreSQL  │ │
│         │ Port 5432   │ │
│         └─────────────┘ │
└─────────────────────────┘
```

## Getting Started

### Prerequisites
- Docker & Docker Compose (or Node.js 20+ and PostgreSQL for local dev)

### Installation

```bash
# Clone repository
git clone https://github.com/yourusername/QPS-tracker.git
cd QPS-tracker

# Start with Docker
docker-compose up --build
```

### Access Points
- **Frontend**: http://localhost:9002
- **Backend API**: http://localhost:3000
- **Health Check**: http://localhost:3000/health

## API Documentation

### Profiles Endpoints

```bash
# Get all profiles
GET /api/profiles

# Get specific profile
GET /api/profiles/:name

# Create profile
POST /api/profiles
Content-Type: application/json
{
  "name": "Production-v1",
  "currentQps": 100,
  "targetQps": 1000,
  "services": [
    {"name": "API Server", "cpu": 2, "ram": 4, "ssd": 10}
  ]
}

# Update profile
PUT /api/profiles/:name

# Delete profile
DELETE /api/profiles/:name
```

### Calculations Endpoint

```bash
# Calculate resources
POST /api/calculations
Content-Type: application/json
{
  "currentQps": 100,
  "targetQps": 1000,
  "services": [
    {"name": "API", "cpu": 2, "ram": 4, "ssd": 10}
  ]
}
```

## Project Structure

```
QPS-tracker/
├── backend/                    # Express.js API
│   ├── src/
│   │   ├── index.ts           # Server entry point
│   │   └── routes/
│   │       ├── profiles.ts    # Profile CRUD endpoints
│   │       └── calculations.ts # QPS calculation logic
│   ├── prisma/
│   │   └── schema.prisma      # Database schema
│   └── package.json
├── src/                        # Next.js Frontend
│   ├── app/
│   │   ├── page.tsx           # Main calculator page
│   │   └── layout.tsx         # Root layout
│   ├── lib/
│   │   └── api.ts             # API client utilities
│   ├── components/            # React components
│   └── hooks/                 # Custom React hooks
├── docker-compose.yml         # Docker Compose config
├── Dockerfile                 # Frontend Docker image
└── README.md                  # This file
```

## Docker Commands

```bash
# Start services
docker-compose up --build

# Start in background
docker-compose up -d --build

# Stop services
docker-compose down

# Remove everything including database
docker-compose down -v

# View logs
docker-compose logs -f

# View specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Execute command in container
docker-compose exec backend npm run db:push
docker-compose exec postgres psql -U qpsuser -d qpsdb
```

## Development

### Hot Reload
- Backend changes auto-reload via tsx watch
- Frontend changes auto-reload via Next.js dev server

### Database Operations

```bash
# Push schema to database
docker-compose exec backend npm run db:push

# Open Prisma Studio (visual database explorer)
docker-compose exec backend npm run db:studio

# Generate Prisma client
docker-compose exec backend npm run prisma:generate
```

### Database Access

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U qpsuser -d qpsdb

# Inside psql:
\dt                    # List all tables
SELECT * FROM "Profile";  # View all profiles
\q                     # Exit
```

## Troubleshooting

### Services Won't Start

```bash
# Complete reset
docker-compose down -v
docker system prune -a
docker-compose up --build
```

### Port Already in Use

```bash
# Check what's using the port
lsof -i :9002
lsof -i :3000

# Kill the process
kill -9 <PID>

# Or use different ports
FRONTEND_PORT=9003 BACKEND_PORT=3001 docker-compose up
```

### Backend Can't Connect to Database

```bash
# Check PostgreSQL logs
docker-compose logs postgres

# Verify database is healthy
docker-compose ps

# Reset database
docker-compose down -v
docker-compose up --build
```

### Frontend Can't Reach Backend

```bash
# Check backend is running
curl http://localhost:3000/health

# Check API endpoint
curl http://localhost:3000/api/profiles

# Verify API URL in .env
cat .env | grep NEXT_PUBLIC_API_URL
```

## Documentation

- **Quick Start**: See `DOCKER_QUICKSTART.md`
- **Troubleshooting**: See `DOCKER_TROUBLESHOOTING.md`
- **Setup Guide**: See `SETUP_GUIDE.md`
- **What Changed**: See `DOCKER_FIXES.md`
- **Final Setup**: See `FINAL_SETUP.md`

## Environment Variables

```bash
# Frontend (.env)
NEXT_PUBLIC_API_URL=http://localhost:3000/api

# Docker (.env.docker)
NODE_ENV=development
DB_USER=qpsuser
DB_PASSWORD=qpspassword
DB_NAME=qpsdb
BACKEND_PORT=3000
FRONTEND_PORT=9002
```

## Scripts

```bash
# Frontend
npm run dev          # Development server
npm run build        # Production build
npm run start        # Production start
npm run lint         # Lint code
npm run typecheck    # TypeScript check

# Backend (from backend/)
npm run dev          # Development
npm run build        # Build TypeScript
npm run start        # Production
npm run db:push      # Sync database schema
npm run db:migrate   # Run migrations
npm run db:studio    # Prisma Studio
```

## Production Deployment

For production, consider:

1. **Use managed services**
   - PostgreSQL: AWS RDS, Azure Database, Render, Supabase
   - Frontend: Vercel, Netlify, AWS Amplify
   - Backend: Heroku, Railway, AWS ECS/Fargate

2. **Configure properly**
   - Set `NODE_ENV=production`
   - Use strong database credentials
   - Enable HTTPS/SSL
   - Configure CORS properly

3. **Monitor & Log**
   - Set up error tracking (Sentry)
   - Configure structured logging
   - Monitor performance
   - Set up alerts

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing documentation
- Review troubleshooting guides

---

**Happy scaling! 🚀**
