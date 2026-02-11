#!/bin/sh
set -e

echo "[startup] Generating Prisma client..."
npx prisma generate --schema=./src/prisma/schema.prisma

echo "[startup] Running database migrations..."
if [ -d "src/prisma/migrations" ]; then
  echo "[startup] Found migrations directory"
  npx prisma migrate deploy 2>/dev/null || {
    echo "[startup] prisma migrate deploy failed, trying migrate dev..."
    npx prisma migrate dev --skip-generate --skip-seed || true
  }
else
  echo "[startup] No migrations found, creating initial schema..."
  npx prisma migrate dev --skip-generate --skip-seed || true
fi

echo "[startup] Seeding database..."
timeout 10 npm run seed 2>/dev/null || echo "[startup] Seed step skipped/failed"

echo "[startup] Starting Express server on port 4000..."
exec npm run start
