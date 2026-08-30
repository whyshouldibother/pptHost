# pptHost

A self-hostable central host/registry for HTML presentations.

pptHost has two sides:

1. **Public side** (`/`) — browse and open presentations.
2. **Private admin side** (`/admin`) — password protected; add, edit, delete, and toggle visibility of presentations.

Presentations live in **public GitHub repositories** and are served from `raw.githubusercontent.com` inside a sandboxed iframe. pptHost only stores references/metadata, not the presentations themselves.

## Requirements

- Node.js 20+
- Yarn (project uses Yarn 4)
- Any PostgreSQL database (local, Vercel Postgres, Supabase, Neon, RDS, etc.)

## Environment variables

Copy to `.env.local` (or your host's env config). All are optional except a valid database connection.

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | One of these | e.g. `postgres://user:pass@host:5432/dbname` |
| `PGHOST`, `PGPORT`, `PGUSER`, `PGPASSWORD`, `PGDATABASE` | One of these | Standard libpq-style credentials (used when `DATABASE_URL` is not set) |
| `PGSSLMODE` / `DATABASE_SSL` | No | `require`, `disable`, `true`, `false` — override auto-detected SSL |
| `SESSION_PASSWORD` | Yes (prod) | ≥32 chars; used to encrypt session cookies. Generate with `openssl rand -base64 32` |

The `presentations` table is created automatically on first use — no manual schema setup needed.

## Local development

```bash
yarn install
# set your database env vars
yarn dev
```

Open [http://localhost:3000](http://localhost:3000).

The admin password is a bcrypt hash compiled into `lib/auth.ts`.

## Production build

```bash
yarn build
yarn start   # binds to 0.0.0.0, port from $PORT (default 3000)
```

## Hosting anywhere

Because the app only needs Node.js and a PostgreSQL connection, it can be deployed to any Node platform:

- **Vercel, Netlify, Railway, Render, Fly.io** — set `DATABASE_URL` (or `PG*`) and `SESSION_PASSWORD` as environment variables, then run `yarn build` / `yarn start`.
- **Docker / VPS** — set the env vars and run `yarn build && yarn start`. The start script honors `HOSTNAME` and `PORT`.
