# @ds-word/eslint-config

Shared ESLint flat configs for the monorepo.

| Export                                  | Workspace                 |
| --------------------------------------- | ------------------------- |
| `@ds-word/eslint-config/base`           | Generic JS/TS             |
| `@ds-word/eslint-config/nest-js`        | `apps/api`, `@ds-word/db` |
| `@ds-word/eslint-config/next-js`        | `apps/web`                |
| `@ds-word/eslint-config/react-internal` | `@ds-word/ui`             |

Prettier owns formatting (`eslint-config-prettier` disables conflicting ESLint rules). Type-checking is `pnpm check-types`.
