---
name: ds-word-microservices
description: Guides logical service boundaries and future extraction in DS-Word monorepo. Use when discussing microservices, module splitting, or cross-service contracts.
---

# DS-Word microservices (logical)

## Current state

Single NestJS deployable (`apps/api`) with **domain modules**, not separate repos.

## Boundaries

| Module | Responsibility |
|--------|----------------|
| auth | Identity, tokens, OAuth |
| documents | Content metadata + storage refs |
| collaboration | Realtime gateway (future) |
| export | PDF/DOCX jobs (future worker) |

## Extraction rule

Split into a separate service only when: independent scaling, different deploy cadence, or team ownership requires it. Until then, keep modules inside `api` with clear interfaces.

## Communication

- Sync: HTTP internal controllers or shared `@ds-word/db` (avoid cross-module Prisma leakage—go through services).
- Async (future): queue for export jobs; document broker choice when added.