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
- `hooks/` — React Query hooks: one `<domain>.hooks.ts` per API domain (`auth.hooks.ts`, `user.hooks.ts`, …). **Place each hook in the file that matches the API module its `mutationFn` / `queryFn` calls** (e.g. `useLogout` → `auth.api` → `auth.hooks.ts`). Shared UI hooks (e.g. `use-mobile.ts` for shadcn) also live here.
- `features/<name>/` — **reusable UI only** (form fields, sidebar, social buttons). No `hooks/`, `lib/`, or `config/` folders for single-consumer helpers — inline in the component or keep logic in `app/` pages.
- `stores/` — Zustand
- `components/ui/` — shadcn
- `lib/` — shared app constants + `cn` (`utils.ts`, `constants.ts`)

## Page vs component rules

- Prefer **fat `page.tsx` / `layout.tsx`** for one-off screen structure (auth flows, placeholders).
- Extract to `features/` when the same UI is used **2+ times** or a component would exceed ~80 lines of JSX.
- Do not add thin wrapper components whose only job is re-exporting layout markup for a single route.

## shadcn

Add components:

```bash
pnpm --filter web exec shadcn add button
```

## Rules

- Prefer Server Components; client only for interactivity.
- Do not put `@ds-word/ui` turbo-stub components on new screens; use shadcn.
- `NEXT_PUBLIC_API_URL` for browser API base.
- Route protection: `apps/web/proxy.ts` only (`TOKEN_KEY` from `lib/constants.ts`).

## Styling

Tailwind + CSS variables from `app/globals.css` (shadcn theme).