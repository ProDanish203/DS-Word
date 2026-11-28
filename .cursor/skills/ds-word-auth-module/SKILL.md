---
name: ds-word-auth-module
description: Designs and implements DS-Word authentication—register, login, Google OAuth, SSO extensibility, password reset. Use when working on Phase 1 auth in api and web.
---

# DS-Word auth module (Phase 1)

## Planned surfaces

**API** (`apps/api/src/modules/auth/`) — patterns in `docs/backend-module-architecture.md`:

- Register / login (email + password)
- Google OAuth callback
- Forgot / reset password
- Session or JWT (+ refresh) — pick one and document in `docs/development.md`

**Web** (`apps/web/features/auth/`):

- Sign up, sign in, forgot password, reset password pages
- OAuth redirect handling

**DB** (`packages/db`):

- `User`, credentials, OAuth accounts, refresh tokens / sessions, password reset tokens

## Security basics

- Hash passwords (argon2 or bcrypt — choose in implementation and stick to it).
- Rate-limit auth endpoints (later middleware).
- Never log secrets or raw tokens.

## Order of work

1. Schema + migrate
2. API register/login
3. Web forms + cookie/session wiring
4. Google OAuth
5. Password reset flow