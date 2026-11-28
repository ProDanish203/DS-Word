import type { Prisma } from "@ds-word/db";
import { userPublicSelect } from "./user.query";

export const documentCommentSelect = {
  id: true,
  documentId: true,
  authorId: true,
  parentId: true,
  body: true,
  resolvedAt: true,
  resolvedById: true,
  deletedAt: true,
  createdAt: true,
  updatedAt: true,
  author: { select: userPublicSelect },
  resolvedBy: { select: userPublicSelect },
} satisfies Prisma.DocumentCommentSelect;

export type DocumentCommentDbRecord = Prisma.DocumentCommentGetPayload<{
  select: typeof documentCommentSelect;
}>;

export const documentCommentSeenSelect = {
  seenAt: true,
  user: { select: userPublicSelect },
} satisfies Prisma.DocumentCommentSeenSelect;

export type DocumentCommentSeenRecord = Prisma.DocumentCommentSeenGetPayload<{
  select: typeof documentCommentSeenSelect;
}>;
