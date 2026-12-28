# Campus Resource Booking: Lab Equipment

CSC337 Advanced Web Technologies, Lab Final. **Alina Hassan, FA23-BCS-142**, Variant 0 (lab equipment and loans).

- `frontend/`: Next.js App Router, TypeScript, Tailwind CSS, TanStack Query, NextAuth, pino
- `backend/`: the midterm Express and PostgreSQL API, extended with the `/api/v1` routes from the final paper

**Live site:** https://campus-lab-booking.vercel.app ([health check](https://campus-lab-booking.vercel.app/api/health))

Test users: `student1` / `pass1234` and `staff1` / `pass1234`

## Where to find each question

| Question | Files |
|---|---|
| Q1 Rendering | [`DECISIONS.md`](DECISIONS.md), `frontend/src/app/` |
| Q2a TanStack Query | `frontend/src/lib/queries.ts`, `frontend/src/components/booking-form.tsx`, `booking-list.tsx` |
| Q2b NextAuth | `frontend/src/lib/auth.ts`, `frontend/src/middleware.ts`, `frontend/src/app/staff/page.tsx`, `frontend/src/app/api/staff/` |
| Q3 Testing | `frontend/tests/`, `frontend/e2e/`, [`evidence/tests.png`](evidence/tests.png) |
| Q4 Health and logging | `frontend/src/app/api/health/route.ts`, `frontend/src/lib/route.ts`, [`evidence/logs.txt`](evidence/logs.txt) |
| Screenshots | [`evidence/screenshots/`](evidence/screenshots) |

## Run it locally

Needs Node.js 22 and Docker.

```bash
# API on http://localhost:4000
cd backend
cp .env.example .env
docker compose up -d --wait
npm install
npm run setup      # migrations and seed data
npm start

# Web app on http://localhost:3000, in a second terminal
cd frontend
cp .env.example .env.local    # then set NEXTAUTH_SECRET
npm install
npm run build
npm start
```

## Tests

With the database running and the web app built:

```bash
cd frontend
npx playwright install chromium   # first time only
npm test                          # Jest component tests, then the Playwright test
```

## Environment variables

| Project | Variable | Purpose |
|---|---|---|
| frontend | `API_BASE_URL` | Base URL of the API |
| frontend | `NEXTAUTH_URL`, `NEXTAUTH_SECRET` | NextAuth |
| backend | `DATABASE_URL`, `JWT_SECRET` | Postgres connection and token signing |
| backend | `REDIS_URL` | Optional cache. Without it, reads go straight to Postgres |

In production these are set in the Vercel project settings. No `.env` file is committed.
