# Features roadmap

Coarse phases only. **Detailed per-module tasks:** [task-tracker.md](./task-tracker.md) (agents must keep it current).

## Phase 0 — Foundation ✅ (this setup)

- [x] Monorepo, `docs/`, `.cursor/` guidance
- [x] `apps/web`, `apps/api`, `packages/db` scaffold
- [x] Nest health module, Prisma stub `User` model, shadcn/Tailwind on web
- [ ] Local Postgres + first migration (with auth schema)

## Phase 1 — Auth (next)

- [ ] Register / login (email + password)
- [ ] Google OAuth
- [ ] SSO hooks (extensible provider model)
- [ ] Email verification (if required by design)
- [ ] Sessions or JWT + refresh strategy (API uses JWT in httpOnly cookie)
- [ ] Protected routes on web; guards on API

## Phase 2 — Document library & remaining auth flows

- [ ] Forgot password / reset password (API + web; deferred from Phase 1)
- [ ] Document CRUD
- [ ] Folder tree
- [ ] Search
- [ ] Trash / restore / permanent delete

## Phase 3 — Sharing & permissions

- [ ] Share link / invite by email
- [ ] Roles (view, comment, edit)

## Phase 4 — Editor

- [ ] Rich text (Word-like toolbar, styles, lists, etc.)
- [ ] Autosave

## Phase 5 — Collaboration

- [ ] Real-time sync
- [ ] Live cursors / presence

## Phase 6 — Export

- [ ] PDF
- [ ] DOCX

When all tasks in a phase are `done` in the tracker, mark the phase checkbox here. **Agents: do not skip ahead** unless the user asks; always update [task-tracker.md](./task-tracker.md).
