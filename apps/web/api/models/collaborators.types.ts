import type {
  DocumentRole,
  InviteStatus,
  IsoDateString,
  PublicUser,
} from "./common.types";
import type { DocumentSummary } from "./documents.types";

export type Collaborator = {
  id: string;
  documentId: string;
  userId: string;
  role: DocumentRole;
  invitedById: string | null;
  createdAt: IsoDateString;
  user: PublicUser;
};

export type CollaborationInvite = {
  id: string;
  documentId: string;
  role: DocumentRole;
  status: InviteStatus;
  invitedById: string;
  inviteeId: string | null;
  inviteeEmail: string | null;
  expiresAt: IsoDateString | null;
  respondedAt: IsoDateString | null;
  createdAt: IsoDateString;
};

export type CollaborationInviteInbox = CollaborationInvite & {
  document: DocumentSummary;
};

export type CollaboratorsListData = {
  owner: PublicUser;
  collaborators: Collaborator[];
  pendingInvites?: CollaborationInvite[];
};

export type CollaboratorData = {
  collaborator: Collaborator;
};

export type AddCollaboratorData =
  CollaboratorData | { invite: CollaborationInvite };

export type InviteData = {
  invite: CollaborationInvite;
};

export type InvitesListData = {
  invites: CollaborationInvite[];
};

export type InviteInboxData = {
  invites: CollaborationInviteInbox[];
};

export type AcceptInviteData = {
  collaborator: Collaborator;
  invite: CollaborationInvite;
};

export type TransferOwnershipInput = {
  newOwnerUserId: string;
};

export type TransferOwnershipData = {
  newOwnerUserId: string;
};

export type AddCollaboratorInput = {
  role: DocumentRole;
  userId?: string;
  inviteeEmail?: string;
};

export type UpdateCollaboratorRoleInput = {
  role: DocumentRole;
};

export type ExtendInviteInput = {
  expiresAt: string;
};

export type ListCollaboratorsParams = {
  includePendingInvites?: boolean;
};
