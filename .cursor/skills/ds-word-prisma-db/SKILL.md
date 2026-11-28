---
name: ds-word-prisma-db
description: Manages PostgreSQL schema, migrations, and Prisma client in packages/db for DS-Word. Use when adding models, migrations, seeds, or database scripts.
---

# DS-Word Prisma / database

## Single source

`packages/db/prisma/schema.prisma`

## Workflow

1. Edit schema
2. `pnpm --filter @ds-word/db db:migrate` (dev) or `db:push` (prototyping only)
3. `pnpm --filter @ds-word/db db:generate`
4. Export types/models via `@ds-word/db` if needed

## Connection

`DATABASE_URL` in `packages/db/.env` — see `.env.example`.

## Consumers

- `apps/api` depends on `@ds-word/db`
- `apps/web` must **not** import Prisma client in browser bundles