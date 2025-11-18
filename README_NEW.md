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

## Project Structure

```
QPS-tracker/
├── backend/                  # Express.js API
│   ├── src/
│   │   ├── index.ts         # Server setup
│   │   └── routes/
│   │       ├── profiles.ts  # Profile CRUD
│   │       └── calculations.ts  # QPS calculations
│   ├── prisma/
│   │   └── schema.prisma    # Database schema
│   ├── Dockerfile
│   ├── package.json
│   └── start.sh             # Startup script
│
├── src/                      # Next.js Frontend
│   ├── app/
│   │   ├── page.tsx         # Main calculator
│   │   └── layout.tsx       # Root layout
│   ├── lib/
│   │   └── api.ts           # API client
│   ├── components/          # React components
│   └── hooks/               # Custom hooks
│
├── docker-compose.yml       # Docker setup
├── Dockerfile               # Frontend image
└── README.md               # This file
```

## API Endpoints

### Profiles
```
GET    /api/profiles              # Get all profiles
GET    /api/profiles/:name        # Get specific profile
POST   /api/profiles              # Create profile
PUT    /api/profiles/:name        # Update profile
DELETE /api/profiles/:name        # Delete profile
```

### Calculations
```
POST   /api/calculations          # Calculate resources
GET    /health                    # Health check
```

### Example Requests

```bash
# Get all profiles
curl http://localhost:3000/api/profiles

# Create a profile
curl -X POST http://localhost:3000/api/profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production-v1",
    "currentQps": 100,
    "targetQps": 1000,
    "services": [
      {"name": "API Server", "cpu": 2, "ram": 4, "ssd": 10},
      {"name": "Database", "cpu": 4, "ram": 8, "ssd": 100}
    ]
  }'

# Calculate resources
curl -X POST http://localhost:3000/api/calculations \
  -H "Content-Type: application/json" \
  -d '{
    "currentQps": 100,
    "targetQps": 1000,
    "services": [
      {"name": "API", "cpu": 2, "ram": 4, "ssd": 10}
    ]
  }'
```

## Docker Commands

```bash
# Start services
docker-compose up --build

# Stop services
docker-compose down

# Remove database
docker-compose down -v

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Execute command in container
docker-compose exec backend npm run db:push
docker-compose exec postgres psql -U qpsuser -d qpsdb
```

## Environment Variables

**Local Development (.env)**
```
NEXT_PUBLIC_API_URL=http://localhost:3000/api
```

**Docker (.env.docker)**
```
NEXT_PUBLIC_API_URL=http://backend:3000/api
NODE_ENV=development
DB_USER=qpsuser
DB_PASSWORD=qpspassword
DB_NAME=qpsdb
```

## Troubleshooting

### Services Not Starting

```bash
# Full reset
docker-compose down -v
docker system prune -a
docker-compose up --build
```

### Port Already in Use

```bash
# Change ports in .env
FRONTEND_PORT=9003
BACKEND_PORT=3001
docker-compose up
```

### Database Connection Issues

```bash
# Check database logs
docker-compose logs postgres

# Reset database
docker-compose down -v
docker-compose up --build
```

### Frontend Can't Connect to Backend

```bash
# Check backend health
curl http://localhost:3000/health

# Check API endpoint
curl http://localhost:3000/api/profiles

# Verify NEXT_PUBLIC_API_URL in .env
```

## Development

### Hot Reload
- **Backend changes**: Auto-reloaded by tsx watch
- **Frontend changes**: Auto-reloaded by Next.js dev server
- **Database schema**: Run `docker-compose exec backend npm run db:push`

### Database Inspection

```bash
# Connect to PostgreSQL
docker-compose exec postgres psql -U qpsuser -d qpsdb

# List tables
\dt

# View profiles
SELECT * FROM "Profile";

# View services
SELECT * FROM "Service";

# Exit
\q
```

### Database Migrations

```bash
# Push schema to database
npm run db:push

# Open Prisma Studio
npm run db:studio

# Generate Prisma client
npm run prisma:generate
```

## Production Considerations

For production deployment:

1. **Use environment-specific configs**
   - Separate .env files for dev, staging, prod

2. **Enable HTTPS**
   - Use reverse proxy (Nginx, Traefik)
   - SSL/TLS certificates

3. **Database**
   - Use managed PostgreSQL (AWS RDS, Azure Database, etc.)
   - Configure automated backups
   - Set up read replicas for scaling

4. **Container Registry**
   - Push images to Docker Hub or private registry
   - Tag images with version numbers

5. **Monitoring & Logging**
   - Implement structured logging
   - Set up monitoring (Prometheus, Datadog)
   - Configure alerts

6. **Auto-scaling**
   - Use Kubernetes or container orchestration
   - Configure resource limits
   - Set up CI/CD pipeline

## Support & Documentation

- **Quick Start**: See `DOCKER_QUICKSTART.md`
- **Troubleshooting**: See `DOCKER_TROUBLESHOOTING.md`
- **Setup Details**: See `SETUP_GUIDE.md`
- **All Changes**: See `DOCKER_FIXES.md`

## License

MIT

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

---

**Questions?** Open an issue on GitHub or check the documentation files.
