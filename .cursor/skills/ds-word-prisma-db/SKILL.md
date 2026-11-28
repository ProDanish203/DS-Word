---
name: ds-word-prisma-db
description: Manages PostgreSQL schema, migrations, and Prisma client in packages/db for DS-Word. Use when adding models, migrations, seeds, or database scripts.
---

# DS-Word Prisma / database

## Single source

`packages/db/prisma/schema.prisma`

## Workflow

1. Edit `prisma/schema.prisma` (no `url` in datasource — use `prisma.config.ts`)
2. `pnpm --filter @ds-word/db db:migrate` (dev) or `db:push` (prototyping only)
3. `pnpm --filter @ds-word/db db:generate` (also runs on `postinstall` / `build`)
4. Client: `prisma-client` → `packages/db/src/generated/prisma` (compiled under `dist/`) via `@prisma/adapter-pg`
5. API uses `createPrismaClient()` from `@ds-word/db` (see `src/client.ts`)

## Connection

`DATABASE_URL` in `packages/db/.env` — see `.env.example`.

## Consumers

- `apps/api` depends on `@ds-word/db`
- `apps/web` must **not** import Prisma client in browser bundles