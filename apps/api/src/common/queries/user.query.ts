import type { Prisma } from "@ds-word/db";

/** Public user fields for auth/session payloads (no password/salt, no S3 keys). */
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

/** Full profile for the authenticated owner (`GET/PATCH /users/me`). */
export const userProfileSelect = {
  ...userSafeSelect,
  bio: true,
  picture: true,
} satisfies Prisma.UserSelect;

export type UserProfileDbRecord = Prisma.UserGetPayload<{
  select: typeof userProfileSelect;
}>;

/** `picture` is a resolved URL in API responses (CloudFront or external e.g. Google). */
export type UserProfileRecord = Omit<UserProfileDbRecord, "picture"> & {
  picture: string | null;
};

/** Profile visible to other signed-in users (`GET /users/:id`). */
export const userPublicSelect = {
  id: true,
  name: true,
  bio: true,
  picture: true,
} satisfies Prisma.UserSelect;

export type UserPublicDbRecord = Prisma.UserGetPayload<{
  select: typeof userPublicSelect;
}>;

export type UserPublicRecord = Omit<UserPublicDbRecord, "picture"> & {
  picture: string | null;
};

/** Minimal user for JWT guard / `request.user`. */
export const userAuthSelect = {
  id: true,
  email: true,
  name: true,
  role: true,
} satisfies Prisma.UserSelect;
