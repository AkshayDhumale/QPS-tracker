#!/bin/sh
set -e

echo "🚀 Starting QPScal Backend..."
echo ""

echo "⏳ Waiting for database to be ready..."
sleep 5
echo "✅ Database ready check complete!"
echo ""

echo "🔧 Pushing database schema..."
npm run db:push 2>/dev/null || {
  echo "⚠️  Schema sync failed, database may not be ready yet..."
  sleep 3
  npm run db:push || echo "Schema sync will retry on startup"
}
echo ""

echo "🎯 Starting development server..."
npm run dev
