# DS-Word — Agent documentation index

**Read this folder first.** It is the source of truth for project intent, architecture, and how work should be structured.

| Document                                                           | Purpose                                                          |
| ------------------------------------------------------------------ | ---------------------------------------------------------------- |
| [overview.md](./overview.md)                                       | What DS-Word is, goals, and non-goals                            |
| [architecture.md](./architecture.md)                               | Monorepo layout, apps, packages, boundaries                      |
| [tech-stack.md](./tech-stack.md)                                   | Versions, libraries, and conventions                             |
| [features-roadmap.md](./features-roadmap.md)                       | Core features by phase (coarse)                                  |
| [task-tracker.md](./task-tracker.md)                               | **Module task list — done / todo / in progress (maintain this)** |
| [conventions.md](./conventions.md)                                 | Modular code, naming, files, and agent workflow                  |
| [development.md](./development.md)                                 | Local setup, env, scripts, and databases                         |
| [data-model.md](./data-model.md)                                   | Prisma entities, folders, collaboration                          |
| [backend-module-architecture.md](./backend-module-architecture.md) | **API modules, `common/`, responses, queries, auth**             |
| [api-conventions.md](./api-conventions.md)                         | API prefix, errors, Swagger                                      |
| [decisions.md](./decisions.md)                                     | Recorded product/architecture choices (e.g. TipTap editor)       |
| [nest-service-pattern.md](./nest-service-pattern.md)               | Pointer → backend-module-architecture                            |

## Current phase

**Setup mostly complete → next: Auth module.** See live status in [task-tracker.md](./task-tracker.md) (**Active focus** + module tables).

Agents: update `task-tracker.md` whenever you start or finish tracked work (same change as the code).

## Repository map

```
apps/
  web/     Next.js UI (shadcn + Tailwind)
  api/     NestJS HTTP API
packages/
  db/      Prisma schema, migrations, generated client
  eslint-config/
  typescript-config/
  ui/      Optional shared React primitives (not shadcn — those live in web)
docs/      This folder — agent + human project context
.cursor/   Rules and project-specific agent skills
```
