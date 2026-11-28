---
name: ds-word-turborepo
description: Run and extend the DS-Word Turborepo monorepo with pnpm filters, task graph, and @ds-word workspaces. Use when changing turbo.json, adding workspaces, root scripts, or build pipelines.
---

# DS-Word Turborepo

## Layout

- Workspaces: `apps/*`, `packages/*` (`pnpm-workspace.yaml`).
- Scope: `@ds-word/*`.

## Before changing turbo

Read installed `turbo` package `docs/README.md` (see root `AGENTS.md`).

## Common commands

```bash
pnpm dev
pnpm build
pnpm --filter web dev
pnpm --filter api dev
pnpm --filter @ds-word/db db:generate
```

## Adding a workspace

1. Create `package.json` with `"name": "@ds-word/<name>"`.
2. Add build/lint/check-types scripts consistent with siblings.
3. Extend root `turbo.json` `outputs` if the workspace emits `dist/` or similar.
4. Wire `dependsOn: ["^build"]` if other packages depend on it (`@ds-word/db` builds before `api`).