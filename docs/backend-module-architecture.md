# Backend module architecture (`apps/api`)

**Canonical guide** for building NestJS modules: minimal code, one concern per file, shared `common/` layer. **Reference module:** `src/modules/auth/`.

Also see: [api-conventions.md](./api-conventions.md) (URLs, Swagger), [development.md](./development.md) (env).

---

## Principles

1. **Thin controllers** — routing, guards, decorators, call service; no Prisma.
2. **Services own logic** — try/catch, `throwError`, return success envelope.
3. **No inline Prisma `select`** — use `common/queries/<model>.query.ts`.
4. **No secrets in responses** — query files define safe field sets.
5. **One module per domain** — register in `AppModule`; avoid god services.
6. **Enums & schema** — only in `packages/db`; import `UserRole`, `AuthProvider`, etc. from `@ds-word/db`.

---

## Repository layout (`apps/api/src`)

```
src/
├── main.ts                 # prefix, CORS, cookie-parser, ValidationPipe, Swagger, global filter
├── app.module.ts           # ConfigModule, PrismaModule, feature modules
├── common/
│   ├── database/
│   │   └── prisma.module.ts    # @Global() → PrismaService
│   ├── decorators/
│   │   ├── roles.decorator.ts  # @Roles(...UserRole)
│   │   └── user.decorator.ts   # @User() — prefer over request.user
│   ├── filters/
│   │   └── http-client-exception.filter.ts
│   ├── guards/
│   │   ├── auth.guard.ts       # JWT cookie + Bearer, @Roles
│   │   └── google-auth.guard.ts
│   ├── queries/                # Prisma select / where shapes only
│   │   └── user.query.ts
│   ├── services/               # Cross-cutting injectables
│   │   └── prisma.service.ts
│   ├── types/
│   │   ├── index.types.ts      # JwtPayload, RequestUser, QueryParams, …
│   │   ├── express.d.ts        # Express.Request.user augmentation
│   │   └── api-response.ts     # ApiSuccessBody / ApiErrorBody (Nest)
│   └── utils/
│       ├── helpers.utils.ts    # throwError, assertDefined, getRandomFileName
│       ├── hash.ts             # hashPassword / verifyPassword (public API)
│       └── password.crypto.ts  # scrypt implementation (do not import in modules)
├── config/                     # (future) typed config factories
└── modules/
    └── <domain>/
        ├── <domain>.module.ts
        ├── <domain>.controller.ts
        ├── <domain>.service.ts
        ├── dto/
        │   └── <domain>.dto.ts
        └── strategies/         # Passport only when needed
```

Add new top-level `common/*` folders only when a **second module** needs the same abstraction (e.g. `mailer.service.ts` in Phase 2).

---

## Feature module anatomy

```
modules/documents/
  documents.module.ts
  documents.controller.ts
  documents.service.ts
  dto/documents.dto.ts
```

| File              | Responsibility                                                      |
| ----------------- | ------------------------------------------------------------------- |
| `*.module.ts`     | Imports (`JwtModule`, etc.), providers, exports                     |
| `*.controller.ts` | `@ApiTags`, routes, `@UseGuards`, `@Body` DTOs, delegate to service |
| `*.service.ts`    | Business logic, Prisma, errors, success payloads                    |
| `dto/*.ts`        | `class-validator` + `@ApiProperty` (+ example values)               |
| `strategies/`     | Passport strategies for OAuth (auth only today)                     |

Register every module in `app.module.ts`.

---

## HTTP & responses

### Success (return from services/controllers)

```json
{
  "success": true,
  "message": "Human-readable summary",
  "data": {},
  "token": "optional — auth only when needed"
}
```

Nest types: `common/types/api-response.ts` → `ApiSuccessBody`. Web client maps via `fromEnvelope()` in `apps/web/api/utils.ts`.

### Errors

- In services: `throwError("message", HttpStatus.*)` from `helpers.utils.ts`.
- Never return `{ success: false }` manually for failures — throw.
- Global `HttpExceptionFilter` normalizes to:

```json
{ "success": false, "statusCode": 400, "message": "…" }
```

- Prisma known errors (`P2002`, `P2025`, …) are mapped in the same filter.
- Use `assertDefined(value, message, status)` when TypeScript must narrow nullable Prisma results.

### Service try/catch pattern

```typescript
try {
  // logic
  return { success: true, message: "…", data: { … } };
} catch (error) {
  this.rethrow(error, HttpStatus.BAD_REQUEST); // private helper in service
}
```

`rethrow`: if `error instanceof HttpException` → rethrow; else `throwError(error.message, fallback)`.

---

## Authentication & current user

| Piece                    | Location                                                                 |
| ------------------------ | ------------------------------------------------------------------------ |
| Cookie                   | Name `token`, httpOnly; set in `AuthService.setJwtTokenToCookies`        |
| JWT payload              | `{ id, email, role }` — `JwtPayload` in `index.types.ts`                 |
| Guard                    | `AuthGuard` — reads cookie or `Authorization: Bearer`                    |
| Current user in handlers | **`@User() user: RequestUser`** — not `@Req()` for user fields           |
| Role gate                | `@UseGuards(AuthGuard)` + `@Roles(UserRole.ADMIN, …)`                    |
| Logout                   | `@UseGuards(AuthGuard)` + pass `Request` only when cookie clear needs it |

`Request.user` is typed via `express.d.ts`; populated by `AuthGuard` using `userAuthSelect` from `user.query.ts`.

---

## Database access

1. Inject `PrismaService` (global).
2. Call `this.prisma.client.<model>.<method>({ … })`.
3. **Never** import `PrismaClient` directly in modules.
4. Schema/migrations **only** in `packages/db`.

### Queries folder

`common/queries/<model>.query.ts`:

```typescript
export const userSafeSelect = { … } satisfies Prisma.UserSelect;
export type UserSafeRecord = Prisma.UserGetPayload<{ select: typeof userSafeSelect }>;
```

Use in services:

```typescript
select: userSafeSelect,
```

Add `documentSafeSelect`, `folderListSelect`, etc. as new domains land — **not** private methods on services.

---

## DTOs & validation

- One file per domain: `dto/<domain>.dto.ts` (or split if large).
- Fields: `class-validator` decorators + `@ApiProperty({ example: "…" })`.
- Global `ValidationPipe` in `main.ts`: `whitelist: true`, `forbidNonWhitelisted: true`.
- Use `UserRole` enum from `@ds-word/db` in DTOs (`@IsEnum(UserRole)`).

---

## Swagger

- Controller: `@ApiTags("<domain>")`.
- Each route: `@ApiOperation({ summary: "…" })`.
- DTOs drive request body schemas via `@ApiProperty`.
- Bearer auth enabled in `main.ts` for protected routes documentation.

---

## Auth module checklist (template for new domains)

When adding a module, mirror auth where it applies:

- [ ] `modules/<domain>/` created
- [ ] Registered in `AppModule`
- [ ] DTOs with validator + Swagger examples
- [ ] Service: try/catch, `throwError`, success envelope
- [ ] Controller: thin; `@User()` / guards as needed
- [ ] Queries file if multiple `select` shapes exist
- [ ] No inline selects; no Prisma in controller
- [ ] Update `docs/task-tracker.md` when starting/finishing

---

## Auth-only / Phase 2 (do not copy into new modules yet)

- Forgot/reset password, verify email (`auth.dto.ts` stubs) — **Phase 2**
- `MailerService`, `StorageService`, `FileInterceptor` on register — not implemented
- See [features-roadmap.md](./features-roadmap.md)

---

## Anti-patterns

- Large controllers with Prisma calls
- Duplicate `select: { id: true, … }` across files
- Reading `request.user` in every handler instead of `@User()`
- Catching errors and returning generic 200 with `success: false`
- New Prisma models outside `packages/db`
- Using `@prisma/client` in `apps/api` — use `@ds-word/db`

---

## Quick imports cheat sheet

| Need                          | Import from                                                          |
| ----------------------------- | -------------------------------------------------------------------- |
| Prisma DB                     | `PrismaService` → `prisma.client`                                    |
| Enums                         | `@ds-word/db` (`UserRole`, …)                                        |
| Throw HTTP error              | `throwError`, `assertDefined` → `common/utils/helpers.utils.ts`      |
| User select                   | `userSafeSelect` / `userAuthSelect` → `common/queries/user.query.ts` |
| Handler user                  | `@User()` → `common/decorators/user.decorator.ts`                    |
| Roles metadata                | `@Roles()` → `common/decorators/roles.decorator.ts`                  |
| Shared DTO types / pagination | `common/types/index.types.ts`                                        |
