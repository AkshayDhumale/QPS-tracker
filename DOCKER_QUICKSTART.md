# Quick Start Guide

## Prerequisites

- Docker installed
- Docker Compose installed
- Port 3000 and 9002 available (or update `.env`)

## Run Everything with Docker

```bash
# From project root
docker-compose up --build
```

**First run will take 2-3 minutes** while building images and initializing the database.

Services will start on:
- **Frontend**: http://localhost:9002
- **Backend API**: http://localhost:3000
- **Database**: PostgreSQL on port 5432

## What's Included

✅ **Frontend** (Next.js 15)
- QPS calculator interface
- Service management
- Profile save/load functionality
- Real-time resource calculations

✅ **Backend API** (Express.js)
- Profile CRUD operations (`/api/profiles`)
- Resource calculation endpoint (`/api/calculations`)
- PostgreSQL integration with Prisma ORM
- Health check endpoint (`/health`)

✅ **Database** (PostgreSQL 16)
- Persistent storage for profiles
- Service data management
- Automatic initialization on first run

## First Time Setup

1. **Start services**:
   ```bash
   docker-compose up --build
   ```

2. **Wait for database**:
   Watch logs until you see "database system is ready to accept connections"

3. **Open in browser**:
   http://localhost:9002

4. **Test the app**:
   - Add services with resource requirements
   - Adjust QPS values
   - Click "Calculate Required Resources"
   - Save configurations as profiles

## API Quick Reference

```bash
# Health check
curl http://localhost:3000/health

# Get all profiles
curl http://localhost:3000/api/profiles

# Create a profile
curl -X POST http://localhost:3000/api/profiles \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Production",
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

## Customize Ports

Create/edit `.env`:

```bash
BACKEND_PORT=3000
FRONTEND_PORT=9002
DB_PORT=5432
```

Or pass on command line:

```bash
FRONTEND_PORT=9003 BACKEND_PORT=3001 docker-compose up
```

## Stop Services

```bash
# Stop but keep data
docker-compose down

# Stop and remove everything (database too)
docker-compose down -v
```

## Logs & Debugging

```bash
# View all logs
docker-compose logs -f

# View specific service
docker-compose logs -f backend
docker-compose logs -f frontend

# Check service status
docker-compose ps
```

## Common Issues

| Issue | Solution |
|-------|----------|
| Port in use | Change port in `.env` or `docker-compose down` |
| Database error | Wait longer (5-10 sec), check `docker-compose logs postgres` |
| API not responding | Verify backend running: `curl http://localhost:3000/health` |
| Frontend blank page | Check browser console, verify `NEXT_PUBLIC_API_URL` |

**More help?** See `DOCKER_TROUBLESHOOTING.md`

## Development

### Hot Reload

- Backend changes auto-detected
- Frontend changes auto-detected  
- No restart needed

### Run Commands in Docker

```bash
# Execute in backend container
docker-compose exec backend npm run db:push

# Check database
docker-compose exec postgres psql -U qpsuser -d qpsdb -c "SELECT * FROM \"Profile\";"
```

### Reset Everything

```bash
docker-compose down -v
docker system prune -a
docker-compose up --build
```

## Next Steps

- See `SETUP_GUIDE.md` for detailed documentation
- See `DOCKER_TROUBLESHOOTING.md` for error solutions
- Read `README.md` for architecture overview

