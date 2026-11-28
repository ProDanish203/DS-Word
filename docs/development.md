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

3. Generate client and run migrations (Prisma 7 — connection URL in `packages/db/prisma.config.ts`):

```bash
pnpm --filter @ds-word/db db:generate
pnpm --filter @ds-word/db db:migrate
pnpm --filter @ds-word/db db:ping   # optional: verify DB + adapter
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

| App      | URL                            |
| -------- | ------------------------------ |
| web      | http://localhost:3000          |
| api      | http://localhost:8000 (`PORT`) |
| Swagger  | http://localhost:8000/docs     |
| API base | http://localhost:8000/api/v1   |

## Useful commands

```bash
pnpm format          # Prettier write (shared @ds-word/prettier-config)
pnpm format:check    # Prettier check only (used by pre-push hook)
pnpm lint            # ESLint in all workspaces via Turborepo
pnpm lint:check      # Same as lint (alias for hooks/CI)
pnpm check-types
pnpm build
```

### Git hooks (Husky)

After `pnpm install`, Husky registers a **pre-push** hook that runs `pnpm format:check` and `pnpm lint:check`. Fix formatting with `pnpm format` before pushing.

Shared tooling packages: `packages/prettier-config`, `packages/eslint-config` (exports `base`, `nest-js`, `next-js`, `react-internal`).

## Environment

| Variable              | Where         | Purpose                             |
| --------------------- | ------------- | ----------------------------------- |
| `DATABASE_URL`        | `@ds-word/db` | PostgreSQL connection string        |
| `PORT`                | `apps/api`    | HTTP port (default 8000)            |
| `NEXT_PUBLIC_API_URL` | `apps/web`    | e.g. `http://localhost:8000/api/v1` |

Add auth-related variables in Phase 1; document them here when introduced.
