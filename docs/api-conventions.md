# API conventions (NestJS)

## Base URL

| Item          | Value                                                    |
| ------------- | -------------------------------------------------------- |
| Global prefix | `api/v1`                                                 |
| Default port  | `8000` (`PORT` in `apps/api/.env`)                       |
| CORS          | `WEB_ORIGIN` — comma-separated origins (no code default) |
| Swagger UI    | `http://localhost:8000/docs`                             |
| Web client    | `NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1`       |

## Response shapes

**Success** (controllers):

```json
{ "success": true, "message": "…", "data": {} }
```

Types: `apps/api/src/common/types/api-response.ts` → `ApiSuccessBody`.

**Error** (global `HttpExceptionFilter`):

```json
{ "success": false, "statusCode": 400, "message": "…" }
```

Maps to web `fromEnvelope` / `messageFromError` in `apps/web/api/utils.ts`.

## Auth

- Cookie name: `token` (httpOnly). `POST /auth/register`, `/auth/login` set cookie; `POST /auth/logout` clears it.
- Bearer header still supported for non-browser clients.
- Param decorator: `@User()` from `common/decorators/user.decorator.ts`.
- Role checks: `@Roles(UserRole.ADMIN)` with `AuthGuard` (uses `UserRole` from `@ds-word/db`).

## Swagger

- Decorate controllers with `@ApiTags`, actions with `@ApiOperation`.
- DTOs: `@ApiProperty` on fields; use in controller method signatures.
- Bearer auth configured in `main.ts` for future JWT.

## Module architecture

Full layout, errors, queries, and checklists: **[backend-module-architecture.md](./backend-module-architecture.md)**.

## Shared pieces (summary)

| Path                                             | Role                          |
| ------------------------------------------------ | ----------------------------- |
| `common/filters/http-client-exception.filter.ts` | Global errors + Prisma codes  |
| `common/queries/*.query.ts`                      | Prisma `select` shapes        |
| `common/utils/helpers.utils.ts`                  | `throwError`, `assertDefined` |
| `common/decorators/user.decorator.ts`            | `@User()`                     |
