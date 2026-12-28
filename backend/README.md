# CUI Campus Resource Booking Service

> **Lab final:** the `/api/v1` routes in `src/routes/v1.js` are the contract the Next.js frontend uses. Redis is now optional. The rest of this file describes the midterm.

Reference implementation of the Variant 0 design (Lab Equipment catalogue + Loan bookings) from the CSC337 lab midterm. Node.js + Express + PostgreSQL + Redis + Socket.IO.

## What's in here

- Express REST API covering the full contract: equipment CRUD, loans with state machine, nested staff reads.
- PostgreSQL schema with the derived availability view and the capacity SQL exactly as designed.
- JWT auth and role-based access control (student / staff / admin).
- Redis cache-aside for the hot equipment reads, with explicit invalidation hooks.
- Socket.IO + Redis adapter for the two live channels: `availability:changed` (public) and `loan:statusChanged` (owner-only).
- A tiny `public/index.html` test page that logs in, pushes requests and shows live events arriving.

## Prerequisites

- Node.js 20+
- Docker + Docker Compose (for Postgres and Redis)

## Quick start

```bash
# 1. clone + enter the folder
cd cui-booking

# 2. copy env
cp .env.example .env

# 3. bring up Postgres + Redis
docker compose up -d

# 4. install deps
npm install

# 5. run migrations + seed data
npm run setup

# 6. start the server
npm start
```

Open http://localhost:4000 — the test page logs you in as different roles and demonstrates live events.

## Seeded users (all password `password`)

- `admin@cui.edu.pk` — admin
- `staff@cui.edu.pk` — staff
- `alice@cui.edu.pk`, `bob@cui.edu.pk`, `carol@cui.edu.pk` — students

## Seeded equipment

Five lab items with varying quantities so you can watch the 409 trigger when you push past capacity.

## Hitting the API with curl

```bash
# login
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"alice@cui.edu.pk","password":"password"}' | jq -r .token)

# list equipment (served from cache after the first call)
curl -s http://localhost:4000/api/equipment \
  -H "authorization: Bearer $TOKEN" | jq

# create a loan (returns 201 or 409 if you over-request)
curl -i -X POST http://localhost:4000/api/loans \
  -H "authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' \
  -d '{
    "equipmentId":"<paste an id from the list>",
    "quantity":2,
    "startTime":"2026-11-20T09:00:00Z",
    "endTime":"2026-11-20T13:00:00Z"
  }'

# my loans
curl -s http://localhost:4000/api/loans/mine \
  -H "authorization: Bearer $TOKEN" | jq

# staff: confirm a loan (grab the token from the staff login first)
STAFF=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"staff@cui.edu.pk","password":"password"}' | jq -r .token)

curl -i -X PATCH http://localhost:4000/api/loans/<loan-id>/confirm \
  -H "authorization: Bearer $STAFF"
```

## Mapping back to the design document

| Design section | Where in the code |
|---|---|
| Data model | `migrations/001_init.sql` |
| API contract | `src/routes/*.js` |
| RBAC matrix | `src/middleware/auth.js`, `src/middleware/rbac.js` |
| Loan state machine + 409 SQL | `src/services/loan.service.js` |
| Real-time events | `src/events.js`, `src/server.js` (Socket.IO wiring) |
| Caching plan | `src/cache.js`, used by `src/services/equipment.service.js` |

## Project layout

```
cui-booking/
├── docker-compose.yml
├── package.json
├── .env.example
├── migrations/001_init.sql
├── seeds/seed.sql
├── scripts/
│   ├── migrate.js
│   └── seed.js
├── public/index.html         # live test page
└── src/
    ├── server.js
    ├── db.js
    ├── redis.js
    ├── cache.js
    ├── events.js
    ├── logger.js
    ├── middleware/
    │   ├── auth.js
    │   ├── rbac.js
    │   └── error.js
    ├── routes/
    │   ├── auth.js
    │   ├── equipment.js
    │   └── loans.js
    └── services/
        ├── equipment.service.js
        └── loan.service.js
```
