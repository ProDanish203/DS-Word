---
name: ds-word-nextjs-frontend
description: Builds DS-Word Next.js UI with App Router, shadcn/ui, Tailwind, and feature folders under apps/web. Use when creating pages, components, hooks, or frontend auth flows.
---

# DS-Word Next.js frontend

## Structure

- `app/(root)/`, `app/(auth)/`, … — route groups; URLs omit group names (`/sign-in` not `/(auth)/sign-in`)
- `providers/` — one file per provider; `index.tsx` composes them
- `schema/` — Zod + `*Input` types (`auth.schema.ts`, …)
- `api/` — `client.ts`, `types.ts` (`ApiEnvelope`, `ApiResult`), `utils.ts` (`fromEnvelope`, `messageFromError`), `<domain>.api.ts`
- `features/<name>/` — UI + react-hook-form + query hooks
- `stores/` — Zustand
- `components/ui/` — shadcn
- `lib/` — `cn` only

## shadcn

Add components:

```bash
pnpm --filter web exec shadcn add button
```

## Rules

- Prefer Server Components; client only for interactivity.
- Do not put `@ds-word/ui` turbo-stub components on new screens; use shadcn.
- `NEXT_PUBLIC_API_URL` for browser API base.

## Styling

Tailwind + CSS variables from `app/globals.css` (shadcn theme).