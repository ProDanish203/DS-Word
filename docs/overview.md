# Overview

**DS-Word** is a deliberately over-engineered Microsoft Word–style document product used to practice full-stack architecture end to end: modular monorepo, NestJS APIs, Next.js UI, PostgreSQL, real-time collaboration, and exports.

## Goals

- Production-shaped boundaries (modules, packages, clear ownership of data vs UI).
- Minimal, focused diffs; no god files.
- Feature delivery in **modules** (auth → documents → sharing → editor → export → collaboration).

## Product scope (high level)

- **Identity**: Email/password, SSO, Google sign-in, password reset.
- **Library**: Folders, search, trash, document CRUD.
- **Collaboration**: Sharing permissions, real-time editing, live cursors.
- **Editor**: Rich text comparable to Word (later phase).
- **Export**: PDF, DOCX, and related formats (later phase).

## Non-goals (for now)

- Mobile-native clients.
- Full Office compatibility parity on day one.
- Microservices split across repos (monorepo first; services are **logical modules** inside `api` until scale demands otherwise).
