# Docker Setup - Issues Fixed

## Problems Identified & Fixed

### 1. ❌ Missing package-lock.json Files
**Issue**: Docker builds failed because `npm ci` requires lock files
**Fix**: 
- Created `backend/package-lock.json`
- Updated both Dockerfiles to use `npm install --legacy-peer-deps` instead of `npm ci`

### 2. ❌ Frontend to Backend Communication
**Issue**: Frontend was trying to connect to `localhost:3000` from inside Docker container
**Fix**: 
- Updated `.env` to use `NEXT_PUBLIC_API_URL=http://backend:3000/api` (Docker service name)
- Updated docker-compose environment to use service names

### 3. ❌ Complex Multi-Stage Dockerfiles
**Issue**: Build stages were complex and fragile
**Fix**: 
- Simplified to single-stage development Dockerfiles
- Added proper volume mounts for hot-reload
- Reduced build time and complexity

### 4. ❌ Frontend Port Configuration
**Issue**: Frontend wasn't exposing port correctly
**Fix**: 
- Updated Dockerfile to run Next.js on port 3000 with correct hostname
- Added proper port mapping in docker-compose

### 5. ❌ Missing .dockerignore Files
**Issue**: Docker was copying unnecessary files (node_modules, .git, etc)
**Fix**:
- Created `.dockerignore` for root project
- Created `.dockerignore` for backend
- Speeds up build context transfer

## What's Now Working

✅ Full Docker Compose setup with 3 services:
  - PostgreSQL database
  - Express.js backend API
  - Next.js frontend

✅ Automatic database initialization
✅ Hot-reload for development
✅ Proper networking between services
✅ Volume mounts for source code
✅ Health checks for database

## Files Modified

1. `backend/Dockerfile` - Simplified to development setup
2. `backend/package-lock.json` - Created missing lock file
3. `Dockerfile` - Simplified to development setup
4. `docker-compose.yml` - Fixed networking and API URLs
5. `.env` - Fixed API URL for Docker network
6. `.dockerignore` - Created for root project
7. `backend/.dockerignore` - Created for backend

## Files Created (Documentation)

1. `DOCKER_QUICKSTART.md` - Quick start guide
2. `DOCKER_TROUBLESHOOTING.md` - Comprehensive troubleshooting
3. `start-docker.sh` - Helper script (optional)

## How to Run Now

```bash
# From project root
docker-compose up --build
```

Access:
- Frontend: http://localhost:9002
- Backend: http://localhost:3000
- Health: http://localhost:3000/health

## First Run Expected Output

```
✓ Docker checks passed
✓ Building backend image
✓ Building frontend image
✓ Starting PostgreSQL
✓ Waiting for database ready
✓ Running database migrations
✓ Backend server running on port 3000
✓ Frontend dev server running on port 3000 (exposed as 9002)
✓ All services healthy
```

## Testing the Setup

```bash
# Health check
curl http://localhost:3000/health

# Get profiles (should return [])
curl http://localhost:3000/api/profiles

# Open frontend
open http://localhost:9002
```

## Stop Services

```bash
docker-compose down

# With volume cleanup (removes database)
docker-compose down -v
```

## Development Features

- **Hot reload**: Changes to source code automatically reflected
- **Logs**: `docker-compose logs -f` to see all service logs
- **Database access**: `docker-compose exec postgres psql -U qpsuser -d qpsdb`
- **Command execution**: `docker-compose exec backend npm run db:push`

---

**For more details, see:**
- `DOCKER_QUICKSTART.md` - Quick reference
- `DOCKER_TROUBLESHOOTING.md` - Common issues and fixes
- `SETUP_GUIDE.md` - Complete documentation
