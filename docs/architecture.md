# Architecture

## Monorepo (Turborepo + pnpm)

| Workspace           | Role                                                                                                                    |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `apps/web`          | Next.js App Router; all user-facing UI; shadcn components under `components/ui`                                         |
| `apps/api`          | NestJS — [backend-module-architecture.md](./backend-module-architecture.md), [api-conventions.md](./api-conventions.md) |
| `packages/db`       | **Only** place for `schema.prisma`, migrations, and Prisma client export                                                |
| `packages/*-config` | Shared ESLint and TypeScript config                                                                                     |

**Rule:** Apps do not define Prisma models. API and scripts import `@ds-word/db`.

## Backend module layout (NestJS)

Each domain gets its own folder under `apps/api/src/modules/<name>/`:

```
<name>.module.ts
<name>.controller.ts
<name>.service.ts
dto/
```

Planned modules (in rough build order): `health`, `auth`, `users`, `documents`, `folders`, `sharing`, `collaboration`, `export`.

Cross-cutting: `common/` (`database`, `decorators`, `filters`, `guards`, `queries`, `services`, `types`, `utils`) — see [backend-module-architecture.md](./backend-module-architecture.md).

Domain modules stay under `modules/<domain>/`; **auth** is the template module.

## Frontend layout (Next.js)

```
app/              App Router — route groups, thin pages
  (root)/         Public / marketing / dashboard shell (e.g. page.tsx → `/`)
  (auth)/         Auth screens (`/sign-in`, `/forgot-password`, `/reset-password`, …)
schema/           Zod form schemas + inferred input types (e.g. auth.schema.ts)
api/              Axios client + domain API modules (e.g. auth.api.ts)
features/<name>/  UI, hooks, react-hook-form wiring
stores/           Zustand client state
components/ui/    shadcn primitives
lib/              Shared utils (cn)
```

- **Forms:** Zod (`schema/`) + react-hook-form + `@hookform/resolvers`.
- **Server state:** TanStack React Query (`providers/react-query.provider.tsx`, composed in `providers/index.tsx`).
- **API:** `api/client.ts` (axios); `api/types.ts` (`ApiEnvelope`, `ApiResult`); `api/utils.ts` (`fromEnvelope`, `messageFromError`); domain `*.api.ts` modules.

Routes should not contain large business logic.

## Data

- **PostgreSQL** via Prisma.
- Auth-related tables land in `packages/db` first; document/collaboration models follow in later phases.

## Real-time (future)

Collaboration will likely add a gateway (WebSockets or dedicated service) still colocated in `api` initially, with Yjs or similar for CRDT sync—document the choice in this file when implemented.
