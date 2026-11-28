# DS-Word task tracker

**Canonical module-wise status.** Agents must **read this before feature work** and **update it in the same change** when tasks start, finish, or scope changes.

High-level phases: [features-roadmap.md](./features-roadmap.md). This file is the detailed checklist.

---

## How to maintain (agents)

1. **Before coding:** Read [Active focus](#active-focus) and the target module section.
2. **When starting work:** Set task(s) to `in_progress`; note owner or PR in the Notes column if useful.
3. **When done:** Set to `done` and add a short note (e.g. `2025-11-28 — health endpoint`).
4. **New scope:** Add rows under the correct module; do not create orphan checklists elsewhere.
5. **Blocked:** Set `blocked` and state dependency in Notes.
6. **Do not skip phases** unless the user explicitly asks (see roadmap).

### Status values

| Status        | Meaning                                                      |
| ------------- | ------------------------------------------------------------ |
| `done`        | Implemented and verified in repo (build/tests as applicable) |
| `in_progress` | Active work this session or open PR                          |
| `todo`        | Planned, not started                                         |
| `blocked`     | Waiting on dependency or decision                            |
| `deferred`    | Out of scope until a later phase                             |
| `n/a`         | Not applicable to current architecture                       |

---

## Active focus

| Field               | Value                                                              |
| ------------------- | ------------------------------------------------------------------ |
| **Phase**           | 2 — Document library (core CRUD + collaborators)                   |
| **Primary module**  | `documents`, `collaborators`                                       |
| **Next actionable** | `pnpm --filter @ds-word/db db:migrate`; then list/get document API |
| **Blocked on**      | —                                                                  |

_Update this table whenever the team moves to a new phase or module._

---

## Module summary

| Module                                               | Phase | Overall        | Done | Todo | In progress |
| ---------------------------------------------------- | ----- | -------------- | ---- | ---- | ----------- |
| [foundation](#module-foundation)                     | 0     | 🔄 In progress | 16   | 2    | 0           |
| [platform-infra](#module-platform-infra)             | 0     | 🔄 In progress | 6    | 1    | 0           |
| [auth](#module-auth)                                 | 1     | 🔄 In progress | 8    | 5    | 0           |
| [users](#module-users)                               | 1+    | ⬜ Not started | 0    | 3    | 0           |
| [documents](#module-documents)                       | 2     | 🔄 In progress | 3    | 3    | 0           |
| [folders](#module-folders)                           | 2     | ⬜ Not started | 0    | 4    | 0           |
| [library-search-trash](#module-library-search-trash) | 2     | ⬜ Not started | 0    | 4    | 0           |
| [sharing](#module-sharing)                           | 3     | 🔄 In progress | 2    | 3    | 0           |
| [editor](#module-editor)                             | 4     | ⬜ Not started | 0    | 6    | 0           |
| [collaboration](#module-collaboration)               | 5     | ⬜ Not started | 0    | 5    | 0           |
| [export](#module-export)                             | 6     | ⬜ Not started | 0    | 4    | 0           |

_Recompute Done/Todo counts when you edit module tables (approximate is fine)._

---

## Module: foundation

**Scope:** Monorepo, agent context, app scaffolds, shared packages.  
**Code:** repo root, `docs/`, `.cursor/`, `apps/web`, `apps/api`, `packages/*`

| ID   | Task                                                    | Status | Notes                                  |
| ---- | ------------------------------------------------------- | ------ | -------------------------------------- |
| F-01 | Turborepo + pnpm workspaces                             | `done` |                                        |
| F-02 | Root `docs/` agent documentation                        | `done` |                                        |
| F-03 | `.cursor/rules` + project skills                        | `done` |                                        |
| F-04 | `AGENTS.md` entry point                                 | `done` |                                        |
| F-05 | `apps/web` Next.js scaffold                             | `done` |                                        |
| F-06 | Tailwind v4 + shadcn pattern (`components/ui`)          | `done` | Button + theme                         |
| F-07 | `apps/api` NestJS scaffold                              | `done` |                                        |
| F-08 | `modules/health` + `GET /health`                        | `done` |                                        |
| F-09 | `packages/db` Prisma package (ORM **7** + `adapter-pg`) | `done` | `prisma.config.ts`, `generated/prisma` |
| F-10 | Prisma domain schema (User, Folder, Document, collab)   | `done` | See `docs/data-model.md`               |
| F-11 | `@ds-word/*` package rename                             | `done` | From `@repo`                           |
| F-12 | Remove template `apps/docs` app                         | `done` | Root `docs/` only                      |
| F-13 | `docker-compose` Postgres                               | `done` |                                        |
| F-14 | Web home + `/sign-in` placeholder                       | `done` |                                        |
| F-17 | Web `schema/`, `api/`, `stores/` layout + auth stubs    | `done` | zod, RHF, zustand, react-query         |
| F-18 | API `src/common/*` folder scaffold                      | `done` | decorators … utils                     |
| F-15 | First Prisma migration applied locally                  | `todo` | After auth schema                      |
| F-16 | Env files documented + local `.env` pattern             | `todo` | User copies examples                   |

---

## Module: platform-infra

**Scope:** CI, email, storage, observability (cross-cutting).  
**Code:** TBD per task

| ID    | Task                                                     | Status        | Notes                                             |
| ----- | -------------------------------------------------------- | ------------- | ------------------------------------------------- |
| P-01  | Root scripts `db:generate` / `db:migrate`                | `done`        |                                                   |
| P-02  | `pnpm-workspace` Prisma build allowlist                  | `done`        | + `approve-builds` doc                            |
| P-03  | API bootstrap (CORS, `api/v1`, Swagger, filter, cookies) | `done`        | `PORT` default 8000                               |
| P-04  | Web `api/client.ts` + `ApiResult` pattern                | `done`        | axios + Query provider                            |
| P-04b | Web `api/models/*` + domain `*.api.ts` for all modules   | `done`        | `callApi`, `ApiDataResult`; no UI hooks yet       |
| P-05  | CI pipeline (lint, typecheck, build)                     | `todo`        | Local: `format:check` + `lint` via Husky pre-push |
| P-06  | Email provider adapter (reset, verify)                   | `deferred`    | Phase 1 auth                                      |
| P-07  | Object storage adapter (exports, assets)                 | `in_progress` | S3 + CloudFront `StorageService`; profiles now    |

---

## Module: auth

**Scope:** Registration, login, OAuth, SSO extensibility, password reset, session/JWT.  
**Code:** `packages/db` (models), `apps/api/src/modules/auth/`, `apps/web/features/auth/`, `apps/web/app/(auth)/*` routes

| ID   | Task                                                   | Status        | Notes                                    |
| ---- | ------------------------------------------------------ | ------------- | ---------------------------------------- |
| A-01 | Auth fields on User (`provider`, password, googleId)   | `done`        | Session/reset tokens later               |
| A-02 | Migration for schema                                   | `in_progress` | `initial_schema` migration               |
| A-03 | Password hashing (`password.crypto.ts`, scrypt + salt) | `done`        | `common/utils`                           |
| A-04 | Register + login API (httpOnly cookie)                 | `done`        |                                          |
| A-05 | JWT auth (cookie + Bearer)                             | `done`        | `JWT_SECRET`, `JWT_EXPIRES_IN_SECONDS`   |
| A-06 | `AuthGuard`, `@User()`, `@Roles()`                     | `done`        | Session user via `GET /users/me`         |
| A-07 | Google OAuth (API + callback)                          | `done`        | Needs Google env vars                    |
| A-08 | SSO provider interface (extensible)                    | `todo`        | Stub second provider optional            |
| A-09 | Forgot password + reset password API                   | `deferred`    | **Phase 2** (not Phase 1)                |
| A-10 | Email verification                                     | `deferred`    | Confirm with user in A-01 design         |
| A-11 | Web: sign-up / sign-in forms                           | `done`        | 2025-11-29 — two-column auth UI + API    |
| A-12 | Web: forgot / reset password UI                        | `todo`        |                                          |
| A-13 | Web: protected layout + redirect                       | `done`        | `proxy.ts` + `token` cookie (web origin) |

---

## Module: users

**Scope:** Profile and account management post-auth.  
**Code:** `apps/api/src/modules/users/`, `apps/web/features/users/`

| ID   | Task                                                 | Status     | Notes                                             |
| ---- | ---------------------------------------------------- | ---------- | ------------------------------------------------- |
| U-01 | `GET/PATCH /users/me`                                | `done`     | + `PATCH /users/me/profile-picture` (multer → S3) |
| U-02 | Account settings UI                                  | `todo`     |                                                   |
| U-04 | Profile picture S3 + `picture` on User               | `done`     | External URL vs S3 key in `picture.utils`         |
| U-05 | `DELETE /users/me/profile-picture`, `GET /users/:id` | `done`     |                                                   |
| U-03 | Delete account (soft delete)                         | `deferred` |                                                   |

---

## Module: documents

**Scope:** Document CRUD, metadata, content storage strategy.  
**Code:** `apps/api/src/modules/documents/`, `apps/web/features/documents/`, Prisma models

| ID    | Task                                             | Status     | Notes                            |
| ----- | ------------------------------------------------ | ---------- | -------------------------------- |
| D-01  | Document content JSON + `DocumentComment` schema | `done`     | Revisions deferred               |
| D-02  | Create / update name / content / delete API      | `done`     | Soft-delete → trash              |
| D-02b | `GET` document by id                             | `done`     | Includes content                 |
| D-03  | List documents (root)                            | `done`     | `status`, `folderId`, pagination |
| D-03b | Restore / permanent delete trash                 | `done`     |                                  |
| D-03c | Move folder / duplicate                          | `done`     |                                  |
| D-04  | Document detail route on web                     | `todo`     |                                  |
| D-05  | Autosave hook interface                          | `deferred` | Phase 4 editor                   |
| D-06  | Ownership + auth checks                          | `done`     | `document-access.utils`          |
| D-07  | Comment threads, seen, resolve, delete API       | `done`     | `modules/comments`; no edit yet  |

---

## Module: folders

**Scope:** Folder hierarchy for library.  
**Code:** `apps/api/src/modules/folders/` (or nested under documents module — decide at implementation)

| ID    | Task                        | Status | Notes |
| ----- | --------------------------- | ------ | ----- |
| FO-01 | Folder model + parent/child | `todo` |       |
| FO-02 | CRUD API + move document    | `todo` |       |
| FO-03 | Folder tree UI              | `todo` |       |
| FO-04 | Breadcrumbs + navigation    | `todo` |       |

---

## Module: library-search-trash

**Scope:** Search and trash lifecycle.  
**Code:** API + `apps/web/features/library/`

| ID   | Task                            | Status | Notes            |
| ---- | ------------------------------- | ------ | ---------------- |
| L-01 | Full-text or indexed search API | `todo` | Design with D-01 |
| L-02 | Search UI                       | `todo` |                  |
| L-03 | Soft-delete + trash listing     | `todo` |                  |
| L-04 | Restore + permanent delete      | `todo` |                  |

---

## Module: sharing

**Scope:** Invites, links, roles.  
**Code:** `apps/api/src/modules/sharing/`, web share dialogs

| ID    | Task                                  | Status | Notes                          |
| ----- | ------------------------------------- | ------ | ------------------------------ |
| S-01  | Share permission model                | `done` | `DocumentRole` + access util   |
| S-02  | Invite by email API                   | `done` | `collaborators` add with email |
| S-02b | Collaborator add / role / remove      | `done` | `modules/collaborators`        |
| S-02c | Revoke pending invite                 | `done` | `PATCH …/invites/:id/revoke`   |
| S-03  | List collaborators / document invites | `done` | `includePendingInvites` query  |
| S-04  | Accept / decline / inbox invites      | `done` | `GET/POST /invites/...`        |
| S-04b | Extend / resend pending invites       | `done` | Default TTL 7 days on create   |
| S-05  | Transfer ownership to ADMIN collab    | `done` | `PATCH …/ownership`            |
| S-03  | Share link generation                 | `todo` |                                |
| S-04  | Accept invite flow (web)              | `todo` |                                |
| S-05  | Enforce permissions on document API   | `todo` |                                |

---

## Module: editor

**Scope:** Rich text Word-like editing.  
**Code:** `apps/web/features/editor/`, optional API for snapshots

| ID   | Task                                   | Status     | Notes                        |
| ---- | -------------------------------------- | ---------- | ---------------------------- |
| E-01 | Editor library choice + ADR in `docs/` | `done`     | TipTap — `docs/decisions.md` |
| E-02 | Toolbar + core formatting              | `todo`     |                              |
| E-03 | Styles, lists, headings                | `todo`     |                              |
| E-04 | Images / tables (stretch)              | `deferred` |                              |
| E-05 | Persist content to API                 | `todo`     |                              |
| E-06 | Autosave                               | `todo`     |                              |

---

## Module: collaboration

**Scope:** Realtime sync, presence, live cursors.  
**Code:** `apps/api/src/modules/collaboration/`, web editor integration

| ID   | Task                                          | Status | Notes                         |
| ---- | --------------------------------------------- | ------ | ----------------------------- |
| C-01 | Realtime transport choice (WebSocket gateway) | `todo` | Document in `architecture.md` |
| C-02 | CRDT integration                              | `todo` |                               |
| C-03 | Presence + live cursors                       | `todo` |                               |
| C-04 | Conflict-free save pipeline                   | `todo` |                               |
| C-05 | Load / auth for collab rooms                  | `todo` | After auth + sharing          |

---

## Module: export

**Scope:** PDF, DOCX export.  
**Code:** `apps/api/src/modules/export/` (+ optional worker)

| ID   | Task                     | Status | Notes |
| ---- | ------------------------ | ------ | ----- |
| X-01 | Export job model + queue | `todo` |       |
| X-02 | PDF export pipeline      | `todo` |       |
| X-03 | DOCX export pipeline     | `todo` |       |
| X-04 | Download UI on web       | `todo` |       |

---

## Changelog (task tracker)

| Date       | Change                                                              |
| ---------- | ------------------------------------------------------------------- |
| 2025-11-28 | Initial tracker; foundation tasks marked from setup                 |
| 2025-11-28 | Web schema/api/stores + API `common/` scaffold (F-17, F-18, P-04)   |
| 2025-11-28 | Initial Prisma schema + `docs/data-model.md`; migrate pending DB    |
| 2025-11-29 | Document + collaborator API modules; `DocumentComment` + content    |
| 2025-11-29 | Document list/get/trash/folder/duplicate + invite inbox & ownership |
| 2025-11-29 | Web auth sign-in/sign-up UI (A-11); shadcn input/label/separator    |
| 2025-11-29 | Next.js `proxy.ts` route guards + web session cookie (A-13)         |

_Append a row when you materially update module status or active focus._
