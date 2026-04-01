# Docker Local Development Guide

## Quick Start (3 commands)

```bash
# 1. Start PostgreSQL + Redis + API (hot-reload dev mode)
docker-compose up -d

# 2. Seed the database with sample data
docker-compose exec api npx ts-node -r tsconfig-paths/register src/shared/database/seeders/index.ts

# 3. Test it
curl http://localhost:5000/api/health
```

**API is now running at** `http://localhost:5000`

---

## What's Running

| Service | Container | Port | Purpose |
|---------|-----------|------|---------|
| PostgreSQL 16 | learnhub-db | 5432 | Database |
| Redis 7 | learnhub-redis | 6379 | Cache |
| LearnHub API | learnhub-api | 5000 | API (dev mode, hot-reload) |

---

## Daily Commands

```bash
# Start everything
docker-compose up -d

# View API logs (live stream)
docker-compose logs -f api

# Stop everything (keep data)
docker-compose down

# Stop + delete all data (fresh start)
docker-compose down -v

# Rebuild after package.json changes
docker-compose up -d --build

# Run seed again
docker-compose exec api npx ts-node -r tsconfig-paths/register src/shared/database/seeders/index.ts

# Open PostgreSQL shell
docker-compose exec postgres psql -U postgres -d learnhub_db

# Open Redis CLI
docker-compose exec redis redis-cli
```

---

## Test Production Build Locally

```bash
# Start prod version (runs on port 5001)
docker-compose --profile prod up -d api-prod

# Test it
curl http://localhost:5001/api/health

# This uses the multi-stage Dockerfile:
# - Stage 1 (builder): Compiles TypeScript → JavaScript
# - Stage 2 (production): Slim image with only compiled JS + PM2
```

---

## Seeded Credentials

| Role | Username | Password |
|------|----------|----------|
| Admin | admin | admin123 |
| Instructor | john_instructor | instructor123 |
| Instructor | jane_instructor | instructor123 |
| Student | alice_student | student123 |
| Student | bob_student | student123 |

---

## Connect Your Frontend

The API allows CORS from `http://localhost:5173` (Vite default).

```bash
# Login and get token
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "alice_student", "password": "student123"}'

# Use the token
curl http://localhost:5000/api/v1/courses \
  -H "Authorization: Bearer <your-access-token>"
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Port 5432 already in use | Stop local PostgreSQL: `brew services stop postgresql` or `sudo systemctl stop postgresql` |
| Port 5000 already in use | Stop local Node server, or change the port mapping in docker-compose.yml |
| DB connection refused | Wait 10 seconds — PostgreSQL takes time to initialize on first run |
| Module not found errors | Rebuild: `docker-compose up -d --build` |
| Want completely fresh start | `docker-compose down -v && docker-compose up -d` |
