# Tech stack

| Layer          | Choice                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| Monorepo       | Turborepo 2.x, pnpm workspaces                                                                                 |
| Runtime        | Node ≥ 24                                                                                                      |
| API            | NestJS (latest), class-validator where DTOs need it; **TypeScript 5.8** in `apps/api` until Nest supports TS 7 |
| DB             | PostgreSQL, **Prisma ORM 7** (`prisma-client` + `@prisma/adapter-pg`), client from `@ds-word/db`               |
| Web            | Next.js (latest), React 19, TypeScript                                                                         |
| UI             | shadcn/ui + Tailwind CSS v4 (in `apps/web`)                                                                    |
| Web forms      | Zod, react-hook-form, `@hookform/resolvers`                                                                    |
| Web data       | TanStack React Query (server state), Zustand (client state), axios (`api/client.ts`)                           |
| Editor (web)   | TipTap — see [decisions.md](./decisions.md)                                                                    |
| Auth (planned) | Credentials + OAuth (Google); session/JWT TBD in auth module design                                            |

## Package namespace

Workspace packages use the **`@ds-word/*`** scope (not `@repo`).

## Turborepo

Before changing `turbo.json` or task graphs, read the installed `turbo` package docs (see root `AGENTS.md`).
