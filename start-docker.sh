#!/bin/bash
set -e

echo "🚀 QPScal Docker Setup"
echo "====================="

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo "❌ Docker is not installed. Please install Docker first."
    exit 1
fi

if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose is not installed. Please install Docker Compose first."
    exit 1
fi

echo "✅ Docker and Docker Compose found"
echo ""

# Remove old containers if they exist
echo "🧹 Cleaning up old containers..."
docker-compose down -v 2>/dev/null || true

echo ""
echo "🔨 Building and starting services..."
echo ""

# Build and start containers
docker-compose up --build

echo ""
echo "✅ Services are running!"
echo ""
echo "Access the app at:"
echo "  Frontend: http://localhost:9002"
echo "  Backend API: http://localhost:3000"
echo "  Health Check: http://localhost:3000/health"
echo ""
echo "To stop services, press Ctrl+C or run:"
echo "  docker-compose down"
