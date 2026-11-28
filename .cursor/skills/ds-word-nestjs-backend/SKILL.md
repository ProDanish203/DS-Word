---
name: ds-word-nestjs-backend
description: Implements NestJS API modules in apps/api for DS-Word—controllers, services, DTOs, guards, queries, and Prisma via PrismaService. Use when building backend endpoints or structuring a new domain module.
---

# DS-Word NestJS backend

## Read first

**`docs/backend-module-architecture.md`** — `common/` layout, responses, errors, queries, `@User()`, checklist.

**Reference code:** `apps/api/src/modules/auth/`.

## New module (minimal steps)

1. Create `modules/<domain>/` (module, controller, service, `dto/<domain>.dto.ts`).
2. Register in `AppModule`.
3. Add `common/queries/<model>.query.ts` when you need shared `select` shapes.
4. Controller: `@ApiTags`, guards, `@User()`; Service: try/catch + `throwError` + success envelope.
5. Update `docs/task-tracker.md`.

## Non-negotiables

- No Prisma in controllers; no schema outside `packages/db`.
- No inline `select` blobs — use `common/queries/`.
- Success: `{ success: true, message, data }`. Failures: throw (`throwError`).
- Current user: `@User()` not manual `request.user` (except rare `Request` needs like logout cookie).

## Auth / env

See `docs/api-conventions.md` — `api/v1`, port `8000`, cookie `token`, `UserRole` from `@ds-word/db`.