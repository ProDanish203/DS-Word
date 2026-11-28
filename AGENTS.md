# DS-Word — Agent instructions

<!-- BEGIN:turborepo-agent-rules -->

# This is NOT the Turborepo you know

Turborepo configuration, task behavior, and CLI commands can vary between installed versions and may differ from your training data. Resolve the `turbo` package from this file's directory or relevant workspace; in monorepos, it may not be visible from the repository root. For example, run `node -p "require.resolve('turbo/package.json')"` from a workspace that depends on `turbo`.

Read `docs/README.md` inside that installed package first, then read the relevant pages from its `docs/` directory before changing Turborepo configuration or commands. Heed deprecation notices. These bundled docs match the installed package version and are available without network access.

This block is written and re-added by `turbo` before repository-scoped commands when an AI agent is detected. In the Turborepo source repository, its template is defined in `crates/turborepo-cli/src/cli/agent_guidance.rs`. Removing the managed block while updates are enabled means a later qualifying invocation will add it again. Set `"agentGuidance": true` in the root `turbo.json` or `turbo.jsonc` to opt in; this does not remove an existing block. Keep the block committed with your work to avoid an uncommitted change on the next agent invocation.
<!-- END:turborepo-agent-rules -->

## Project context (read first)

**Human and agent documentation lives in [`docs/`](./docs/README.md).** Before implementing features, read `docs/README.md`, **`docs/task-tracker.md`** (module status), and `docs/features-roadmap.md` (phases). Update **`docs/task-tracker.md`** when work starts or completes.

Persistent IDE rules: [`.cursor/rules/`](./.cursor/rules/).  
Project skills: [`.cursor/skills/`](./.cursor/skills/).

**Current focus:** see `docs/task-tracker.md`. **API modules:** follow `docs/backend-module-architecture.md` (auth = reference).

**Web (`apps/web`):** `api/<domain>.api.ts` + `hooks/<domain>.hooks.ts` (hooks follow the API module they call); `features/` for shared UI only; pages/layouts own screen markup — see `docs/architecture.md` and skill `ds-word-nextjs-frontend`.
