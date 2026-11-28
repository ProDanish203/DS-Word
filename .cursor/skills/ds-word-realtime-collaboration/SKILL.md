---
name: ds-word-realtime-collaboration
description: Guides DS-Word real-time document collaboration—WebSockets, CRDTs, presence, live cursors. Use when implementing Phase 5 collaboration (not before editor foundation).
---

# DS-Word real-time collaboration (future)

## Prerequisites

- Rich text editor with serializable document model (Phase 4)
- Sharing / permissions (Phase 3)

## Likely approach (TBD when implementing)

- NestJS gateway module under `apps/api/src/modules/collaboration/`
- CRDT (e.g. Yjs) with persisted updates in Postgres or object storage
- Presence channel for cursors and selection

## Agent note

Do not scaffold collaboration infrastructure until `docs/features-roadmap.md` Phase 5 is active unless the user explicitly requests it.