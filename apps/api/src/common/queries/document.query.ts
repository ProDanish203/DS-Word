import type { Prisma } from "@ds-word/db";

/** List / metadata responses (no `content`). */
export const documentSummarySelect = {
  id: true,
  name: true,
  status: true,
  createdById: true,
  folderId: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
} satisfies Prisma.DocumentSelect;

export type DocumentSummaryRecord = Prisma.DocumentGetPayload<{
  select: typeof documentSummarySelect;
}>;

/** Detail responses including editor payload. */
export const documentDetailSelect = {
  ...documentSummarySelect,
  content: true,
} satisfies Prisma.DocumentSelect;

export type DocumentDetailRecord = Prisma.DocumentGetPayload<{
  select: typeof documentDetailSelect;
}>;
