#!/bin/bash
set -e

echo "🚀 QPScal Docker Setup"
echo "====================="
echo ""

# Check prerequisites
if ! command -v docker &> /dev/null; then
    echo "❌ Docker not found. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo "❌ Docker Compose not found. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose found"
echo ""

# Check if containers are already running
if docker ps --format '{{.Names}}' | grep -q qpsdb; then
    echo "⚠️  Containers already running. Stopping them first..."
    docker-compose down
    sleep 2
    echo ""
fi

# Clean up old containers and volumes
echo "🧹 Cleaning up old containers and volumes..."
docker-compose down -v 2>/dev/null || true
echo ""

# Build and start
echo "🔨 Building images (this may take a few minutes on first run)..."
docker-compose build
echo ""

echo "🚀 Starting services..."
docker-compose up -d
echo ""

# Wait for services to be ready
echo "⏳ Waiting for services to be ready..."
for i in {1..30}; do
    if curl -s http://localhost:3000/health > /dev/null 2>&1; then
        echo "✅ Backend is ready!"
        break
    fi
    echo "Waiting... ($i/30)"
    sleep 2
done

sleep 2

echo ""
echo "✨ All services started!"
echo ""
echo "🌐 Access the application:"
echo "   Frontend: http://localhost:9002"
echo "   Backend:  http://localhost:3000"
echo "   API:      http://localhost:3000/api/profiles"
echo ""
echo "📊 To view logs:"
echo "   All:      docker-compose logs -f"
echo "   Backend:  docker-compose logs -f backend"
echo "   Frontend: docker-compose logs -f frontend"
echo ""
echo "⏹️  To stop services:"
echo "   docker-compose down"
echo ""
echo "💾 To reset database:"
echo "   docker-compose down -v"
echo ""
