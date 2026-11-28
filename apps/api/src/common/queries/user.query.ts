import type { Prisma } from "@ds-word/db";

/** Public user fields — safe for API responses (no password/salt). */
export const userSafeSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
  provider: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.UserSelect;

export type UserSafeRecord = Prisma.UserGetPayload<{
  select: typeof userSafeSelect;
}>;

/** Minimal user for JWT guard / `request.user`. */
export const userAuthSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
} satisfies Prisma.UserSelect;