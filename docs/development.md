# Development

## Prerequisites

- Node ≥ 24
- pnpm 11+
- Docker (optional) for Postgres via `docker-compose.yml`

## Install

```bash
pnpm install
```

If pnpm reports `ERR_PNPM_IGNORED_BUILDS` for Prisma, approve build scripts once:

```bash
pnpm approve-builds
# allow: prisma, @prisma/client, @prisma/engines
```

`onlyBuiltDependencies` is listed in `pnpm-workspace.yaml` for fresh clones after approval.

## Database

1. Copy `packages/db/.env.example` to `packages/db/.env` (or root `.env` if you symlink `DATABASE_URL`).
2. Start Postgres:

```bash
docker compose up -d
```

3. Generate client and run migrations (once schema exists):

```bash
pnpm --filter @ds-word/db db:generate
pnpm --filter @ds-word/db db:migrate
```

## Run apps

```bash
# All dev servers (web + api)
pnpm dev

# Single app
pnpm --filter web dev
pnpm --filter api dev
```

Default ports (adjust in app config if needed):

| App | URL |
|-----|-----|
| web | http://localhost:3000 |
| api | http://localhost:8000 (`PORT`) |
| Swagger | http://localhost:8000/docs |
| API base | http://localhost:8000/api/v1 |

## Useful commands

```bash
pnpm lint
pnpm check-types
pnpm build
```

## Environment

| Variable | Where | Purpose |
|----------|-------|---------|
| `DATABASE_URL` | `@ds-word/db` | PostgreSQL connection string |
| `PORT` | `apps/api` | HTTP port (default 8000) |
| `NEXT_PUBLIC_API_URL` | `apps/web` | e.g. `http://localhost:8000/api/v1` |

Add auth-related variables in Phase 1; document them here when introduced.