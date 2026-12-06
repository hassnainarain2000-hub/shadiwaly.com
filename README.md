# Shadiwaly

Multi language rishta listing site. One Next.js monorepo: public site, admin app and a BullMQ worker.

## Stack

TypeScript strict, Next.js App Router, PostgreSQL with Prisma, Redis and BullMQ, Tailwind CSS, next-intl, zod.

## Local setup

```bash
cp .env.example .env          # then fill the values you need
docker compose up -d          # PostgreSQL on 5433, Redis on 6379, Mailpit on 1025/8025
npm install
npm run db:generate           # Prisma client
npm run db:migrate            # apply migrations
npm run db:seed               # lookup options, countries, cities, settings
npm run dev:web               # http://127.0.0.1:3100
```

The site runs on the machine itself, not inside Docker. Docker only runs PostgreSQL, Redis and Mailpit.

Ports on this machine are 3100 for the site and 3101 for admin, because port 3000 is taken by another
local service. Change them in `apps/*/package.json` and in `APP_URL` or `ADMIN_URL` if needed.

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev:web` | Public site with hot reload |
| `npm run dev:admin` | Admin app, English only, noindex |
| `npm run dev:worker` | Background worker for BullMQ jobs |
| `npm run typecheck` | TypeScript across every package |
| `npm run build` | Production build of the public and admin apps |
| `npm run db:migrate` | Create and apply a migration |
| `npm run db:seed` | Re-run the seed, safe to repeat |
| `npm run db:studio` | Prisma Studio |
| `scripts/backup-db.sh` | Compressed database dump, keeps seven days |

## Layout

```
apps/web       public site and backend route handlers
apps/admin     admin panel, separate app and subdomain
apps/worker    BullMQ jobs and cron
packages/db    Prisma schema, migrations and seed
packages/i18n  ur, en, hi and bn message files
packages/shared  theme.css brand tokens and shared constants
```

## Health check

`GET /api/health` runs a real query against PostgreSQL and a ping against Redis. It answers 200 when
both are up and 503 with the failing check when they are not.

## Database notes

Migrations live in `packages/db/prisma/migrations`. The `search_indexes` migration adds `pg_trgm`, the
`profiles.search_vector` trigger and the GIN indexes. Prisma cannot express those objects, so when you
create a migration with `prisma migrate dev --create-only`, check the SQL for `DROP INDEX` lines on
them and remove those lines before applying.
