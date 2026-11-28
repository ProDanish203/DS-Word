import type { Prisma } from "@ds-word/db";
import { documentSummarySelect } from "./document.query";
import { userPublicSelect } from "./user.query";

export const collaboratorSelect = {
  id: true,
  documentId: true,
  userId: true,
  role: true,
  invitedById: true,
  createdAt: true,
  user: { select: userPublicSelect },
} satisfies Prisma.DocumentCollaboratorSelect;

export type CollaboratorRecord = Prisma.DocumentCollaboratorGetPayload<{
  select: typeof collaboratorSelect;
}>;

export const collaborationInviteSelect = {
  id: true,
  documentId: true,
  role: true,
  status: true,
  invitedById: true,
  inviteeId: true,
  inviteeEmail: true,
  expiresAt: true,
  respondedAt: true,
  createdAt: true,
} satisfies Prisma.CollaborationInviteSelect;

export type CollaborationInviteRecord = Prisma.CollaborationInviteGetPayload<{
  select: typeof collaborationInviteSelect;
}>;

export const collaborationInviteInboxSelect = {
  ...collaborationInviteSelect,
  document: { select: documentSummarySelect },
} satisfies Prisma.CollaborationInviteSelect;

export type CollaborationInviteInboxRecord =
  Prisma.CollaborationInviteGetPayload<{
    select: typeof collaborationInviteInboxSelect;
  }>;
