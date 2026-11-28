# Conventions

## Code organization

- **One concern per file**; split when a file exceeds ~150 lines of logic or mixes layers (UI + data fetching + types).
- **Next.js routes:** `page.tsx` / `layout.tsx` hold screen-specific markup; use `features/` only for UI shared across routes.
- **`apps/web` data layer:** `api/<domain>.api.ts` and `hooks/<domain>.hooks.ts` (hooks grouped by the API module they call).
- **DB changes only in** `packages/db`.
- **Nest API modules:** follow `docs/backend-module-architecture.md` (reference: `modules/auth/`).
- Prefer **explicit modules** over generic `utils.ts` dumps.

## Naming

- Files: `kebab-case` for routes; `PascalCase` for React components; NestJS uses `*.module.ts`, `*.service.ts`, `*.controller.ts`.
- DTOs: `CreateXDto`, `UpdateXDto`.

## Types

- Share API contracts via DTOs on the backend; mirror minimal types on the frontend in `features/<name>/types.ts` or a future `packages/types` if duplication hurts.

## Agent workflow

1. Read `docs/README.md`, then `docs/task-tracker.md` (**Active focus** + target module).
2. Use `docs/features-roadmap.md` for phase boundaries; use `.cursor/rules/` and `.cursor/skills/`.
3. Update `task-tracker.md` in the same change when tasks start (`in_progress`) or finish (`done`).
4. Keep diffs minimal; match existing patterns in the touched app.
5. Do not commit secrets; use `.env.example` patterns.

## Quality bar

- Organized, minimal, modular — user-stated priority for the whole project.
