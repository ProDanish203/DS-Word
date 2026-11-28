import type { ApiDataResult, ApiResult } from "./types";
import type {
  AddCollaboratorInput,
  AddCollaboratorData,
  CollaboratorData,
  CollaboratorsListData,
  ExtendInviteInput,
  InviteData,
  InvitesListData,
  ListCollaboratorsParams,
  TransferOwnershipData,
  TransferOwnershipInput,
  UpdateCollaboratorRoleInput,
} from "./models/collaborators.types";
import api from "./client";
import { callApi, callApiMessage } from "./utils";

export const listCollaborators = async (
  documentId: string,
  params?: ListCollaboratorsParams,
): Promise<ApiDataResult<CollaboratorsListData>> => {
  return callApi(() =>
    api.get(`/documents/${documentId}/collaborators`, { params }),
  );
};

export const addCollaborator = async (
  documentId: string,
  input: AddCollaboratorInput,
): Promise<ApiDataResult<AddCollaboratorData>> => {
  return callApi(() =>
    api.post(`/documents/${documentId}/collaborators`, input),
  );
};

export const updateCollaboratorRole = async (
  documentId: string,
  collaboratorId: string,
  input: UpdateCollaboratorRoleInput,
): Promise<ApiDataResult<CollaboratorData>> => {
  return callApi(() =>
    api.patch(
      `/documents/${documentId}/collaborators/${collaboratorId}`,
      input,
    ),
  );
};

export const removeCollaborator = async (
  documentId: string,
  collaboratorId: string,
): Promise<ApiResult> => {
  return callApiMessage(
    () =>
      api.delete(
        `/documents/${documentId}/collaborators/${collaboratorId}`,
      ) as Promise<{
        data: {
          success: boolean;
          message?: string;
          data?: Record<string, never>;
        };
      }>,
  );
};

export const listDocumentInvites = async (
  documentId: string,
): Promise<ApiDataResult<InvitesListData>> => {
  return callApi(() => api.get(`/documents/${documentId}/invites`));
};

export const extendDocumentInvite = async (
  documentId: string,
  inviteId: string,
  input: ExtendInviteInput,
): Promise<ApiDataResult<InviteData>> => {
  return callApi(() =>
    api.patch(`/documents/${documentId}/invites/${inviteId}`, input),
  );
};

export const resendDocumentInvite = async (
  documentId: string,
  inviteId: string,
): Promise<ApiDataResult<InviteData>> => {
  return callApi(() =>
    api.post(`/documents/${documentId}/invites/${inviteId}/resend`),
  );
};

export const revokeDocumentInvite = async (
  documentId: string,
  inviteId: string,
): Promise<ApiDataResult<InviteData>> => {
  return callApi(() =>
    api.patch(`/documents/${documentId}/invites/${inviteId}/revoke`),
  );
};

export const transferDocumentOwnership = async (
  documentId: string,
  input: TransferOwnershipInput,
): Promise<ApiDataResult<TransferOwnershipData>> => {
  return callApi(() => api.patch(`/documents/${documentId}/ownership`, input));
};
