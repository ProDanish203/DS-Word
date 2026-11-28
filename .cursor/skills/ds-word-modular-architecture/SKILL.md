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
| Route file > 80 lines JSX | Move to `features/` |
| Service handles 2+ domains | Split services |
| Shared types duplicated 3+ times | Consider `packages/types` |

## Phase discipline

Check `docs/task-tracker.md` (**Active focus**) and `docs/features-roadmap.md`; update the tracker when tasks change; implement only the active phase unless user overrides.