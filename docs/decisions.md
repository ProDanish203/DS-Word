# Architecture & product decisions

Short log of choices that affect multiple layers. Update when scope is settled; link from [task-tracker.md](./task-tracker.md) where relevant.

## Editor: TipTap

|            |                                                                  |
| ---------- | ---------------------------------------------------------------- |
| **Date**   | 2025-11-29                                                       |
| **Phase**  | 4 — Editor (UI); API stores payload from day one                 |
| **Choice** | [TipTap](https://tiptap.dev/) for the Word-like rich text editor |

**Rationale**

- React-friendly, extension model fits toolbar/features roadmap.
- JSON document model maps cleanly to `Document.content` in Prisma.

**Implications**

- Web: implement editor under `apps/web/features/editor/` with TipTap.
- API: `PATCH /documents/:id/content` accepts TipTap/ProseMirror JSON; default empty doc is `{ "type": "doc", "content": [] }`.
- Real-time collaboration (CRDT, cursors) stays Phase 5; content shape should remain compatible with a future collab provider.

## Document comments

|            |                                                                |
| ---------- | -------------------------------------------------------------- |
| **Date**   | 2025-11-29                                                     |
| **Choice** | Threaded comments on documents via `parentId`; no edit API yet |

**Rules**

- **Create / reply:** document owner, `ADMIN`, `EDITOR`, or `COMMENTOR` — not `VIEWER`.
- **Read threads:** anyone with document view access.
- **Delete:** comment author, document owner, or document `ADMIN` collaborator (soft-delete).
- **Resolve / reopen:** comment author, owner, or document `ADMIN`.
- **Seen:** `POST …/comments/:id/seen` records viewers other than the author; authors see `seenBy` on list (their comments) and via `GET …/seen-by`.
- **No update** endpoint until product asks for edit history.
