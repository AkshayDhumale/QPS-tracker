# Docker Setup Troubleshooting

## Quick Fix

If you encounter errors when running `docker-compose up --build`, try:

```bash
# Clean everything
docker-compose down -v

# Rebuild without cache
docker-compose build --no-cache

# Start services
docker-compose up
```

## Common Errors & Solutions

### 1. `npm ci requires package-lock.json`

**Error**: `npm error code EUSAGE - npm ci command can only install with an existing package-lock.json`

**Solution**: Already fixed - Dockerfiles now use `npm install --legacy-peer-deps` instead of `npm ci`

### 2. Port Already in Use

**Error**: `Error: listen EADDRINUSE: address already in use :::3000` or `:::9002`

**Solutions**:

```bash
# Stop and remove all containers
docker-compose down

# Or use different ports
BACKEND_PORT=3001 FRONTEND_PORT=9003 docker-compose up
```

### 3. Database Connection Refused

**Error**: `error: password authentication failed for user "qpsuser"`

**Causes & Solutions**:
- Database not fully initialized yet (takes ~5-10 seconds)
  - Wait for healthcheck to pass
  - Check: `docker-compose logs postgres`

- Wrong credentials
  - Verify `.env` file has correct `DB_USER`, `DB_PASSWORD`
  - Defaults are: `qpsuser` / `qpspassword`

```bash
# Check database status
docker-compose ps

# View database logs
docker-compose logs postgres
```

### 4. Backend Cannot Access Database

**Error**: `error: getaddrinfo ENOTFOUND postgres`

**Solution**: Already fixed - docker-compose uses service name `postgres` instead of `localhost`

### 5. Frontend Cannot Connect to Backend

**Error**: `Failed to fetch from http://localhost:3000/api`

**Solution**: Already fixed - Frontend uses `http://backend:3000/api` (service name within Docker network)

### 6. Prisma Client Not Found

**Error**: `Cannot find module '@prisma/client'`

**Solutions**:

```bash
# Rebuild containers
docker-compose build --no-cache

# Or manually generate client
docker-compose exec backend npm run prisma:generate
```

### 7. Volume Mount Issues

**Error**: `Error: ENOENT: no such file or directory`

**Solution**: Ensure volumes are writable:

```bash
# Fix permissions (Linux/Mac)
chmod -R 755 ./backend/src
chmod -R 755 ./src

# On Windows, ensure Docker is configured properly
# Usually just needs `docker-compose down -v` then `docker-compose up --build`
```

## Verification Checklist

After `docker-compose up --build`:

1. **Check all services running**
   ```bash
   docker-compose ps
   ```
   All should show "Up" status

2. **Test Backend API**
   ```bash
   curl http://localhost:3000/health
   ```
   Should return: `{"status":"OK","timestamp":"..."}`

3. **Test Backend Profiles Endpoint**
   ```bash
   curl http://localhost:3000/api/profiles
   ```
   Should return: `[]` (empty array)

4. **Access Frontend**
   Open browser: http://localhost:9002
   Should see QPS calculator UI

5. **Check Database**
   ```bash
   docker-compose exec postgres psql -U qpsuser -d qpsdb -c "\dt"
   ```
   Should show `Profile` and `Service` tables

## View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend
docker-compose logs -f frontend
docker-compose logs -f postgres

# Last 50 lines
docker-compose logs --tail 50
```

## Database Inspection

```bash
# Connect to database
docker-compose exec postgres psql -U qpsuser -d qpsdb

# Inside psql:
\dt                          # List tables
SELECT * FROM "Profile";     # View profiles
SELECT * FROM "Service";     # View services
\q                          # Exit
```

## Reset Everything

Complete reset (including database):

```bash
# Stop and remove everything
docker-compose down -v

# Remove images
docker-compose down -v --rmi all

# Clean up
docker system prune -a

# Restart fresh
docker-compose up --build
```

## Development Tips

### Hot Reload

Changes to source code automatically reload:
- **Backend** (`backend/src/`): Changes detected by `tsx watch`
- **Frontend** (`src/`): Changes detected by Next.js dev server
- **Database schema** (`backend/prisma/schema.prisma`): Need to run `docker-compose exec backend npm run db:push`

### Access PostgreSQL Directly

```bash
# Start psql interactive shell
docker-compose exec postgres psql -U qpsuser -d qpsdb

# Run single command
docker-compose exec postgres psql -U qpsuser -d qpsdb -c "SELECT COUNT(*) FROM \"Profile\";"
```

### Run Backend Commands

```bash
# Generate Prisma client
docker-compose exec backend npm run prisma:generate

# Push schema changes
docker-compose exec backend npm run db:push

# Build TypeScript
docker-compose exec backend npm run build
```

### View Real-time Logs

```bash
# Follow all logs with timestamps
docker-compose logs -f --timestamps

# Color-coded by service
docker-compose logs -f --timestamps | grep "backend\|frontend\|postgres"
```

## Performance Tips

1. **Exclude node_modules from Docker context**
   - `.dockerignore` files already configured

2. **Use BuildKit for faster builds**
   ```bash
   DOCKER_BUILDKIT=1 docker-compose up --build
   ```

3. **Reduce image size**
   - Using Alpine Linux (`node:20-alpine`)
   - Development Dockerfiles are lightweight

## Platform-Specific Issues

### Mac/Linux

Usually works without issues. If problems:

```bash
# Reset Docker daemon
docker system prune -a
docker-compose up --build
```

### Windows (WSL2)

If file sync issues:

1. Ensure WSL2 is configured: `wsl --set-default-version 2`
2. Store project in WSL filesystem, not Windows
3. Configure Docker Desktop to use WSL2

## Getting Help

If issues persist:

1. Check logs: `docker-compose logs -f`
2. Verify containers running: `docker-compose ps`
3. Rebuild clean: `docker-compose down -v && docker-compose up --build`
4. Check Docker/Docker Compose versions are recent

## Quick Commands Reference

```bash
# Start
docker-compose up --build

# Stop
docker-compose down

# Logs
docker-compose logs -f

# Status
docker-compose ps

# Rebuild specific service
docker-compose build --no-cache backend

# Execute command in service
docker-compose exec backend npm run db:push

# Restart service
docker-compose restart backend

# Remove volumes and start fresh
docker-compose down -v && docker-compose up --build
```
