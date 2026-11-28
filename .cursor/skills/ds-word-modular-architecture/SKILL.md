---
name: ds-word-modular-architecture
description: Enforces modular, minimal, file-scoped organization across DS-Word monorepo. Use when refactoring, adding features, or reviewing large diffs.
---

# DS-Word modular architecture

## Principles

1. **Minimal diff** — solve the requested slice only.
2. **Module boundaries** — backend domain modules (`docs/backend-module-architecture.md`); frontend feature folders.
3. **No god files** — split at ~150 lines of logic or mixed concerns.
4. **Single DB package** — all Prisma in `@ds-word/db`.

## Split guidance

| Smell | Action |
|-------|--------|
| Route file > 80 lines JSX | Move shared chunks to `features/` |
| Service handles 2+ domains | Split services |
| Shared types duplicated 3+ times | Consider `packages/types` |
| `features/*/hooks` or `lib` with one consumer | Inline in component or use `apps/web/hooks/<domain>.hooks.ts` |
| One-off layout/page wrapper component | Put markup in `app/**/layout.tsx` or `page.tsx` |
| New React Query hook | Add to `hooks/<api-domain>.hooks.ts` (same domain as `api/*.api.ts`) |

## Web (`apps/web`) boundaries

- `api/` + `hooks/` — data access and TanStack Query; mirror backend module names.
- `features/` — cross-route UI pieces only.
- `app/` — routes, layouts, and screen-specific composition.

## Phase discipline

Check `docs/task-tracker.md` (**Active focus**) and `docs/features-roadmap.md`; update the tracker when tasks change; implement only the active phase unless user overrides.