# Weather Queue System (Next.js + Redis + Worker + PostgreSQL)

Run everything with:

```bash
docker compose up --build
```

## Services
- app: Next.js frontend + API (port 3000)
- producer: Schedules a weather job every 60s
- worker: Consumes jobs, fetches Open‑Meteo data, upserts into Postgres
- redis: Job queue broker
- postgres: Data store for latest city weather

## API
- POST `/api/job` → enqueue a weather-fetching job
- GET `/api/weather` → latest weather rows from Postgres

## Environment
Copy `.env.example` to `.env` and adjust if needed.

```env
POSTGRES_USER=weather
POSTGRES_PASSWORD=weather
POSTGRES_DB=weather
```

## Pages
- `/` Dashboard with "Fetch Weather Now" and recent job history
- `/weather` Latest data for London, New York, Tokyo, Cairo

## Notes
- Uses BullMQ for Redis queueing
- Uses `pg` for Postgres access
- Open‑Meteo is called without an API key


