# DS-Word

Over-engineered Word-style document app for end-to-end architecture practice (Turborepo, NestJS, Next.js, PostgreSQL, Prisma).

**Agents and contributors:** start at [`docs/README.md`](./docs/README.md).

## Quick start

```bash
pnpm install
docker compose up -d   # optional Postgres
pnpm dev               # web :3000, api :3001
```

Copy env examples:

- `packages/db/.env.example` → `packages/db/.env`
- `apps/api/.env.example` → `apps/api/.env`
- `apps/web/.env.example` → `apps/web/.env.local`

## Workspaces

| Package       | Description                      |
| ------------- | -------------------------------- |
| `web`         | Next.js + shadcn + Tailwind      |
| `api`         | NestJS API                       |
| `@ds-word/db` | Prisma schema & client           |
| `@ds-word/ui` | Optional shared React primitives |

## Scripts

See [`docs/development.md`](./docs/development.md).
