import type { ApiDataResult } from "./types";
import type {
  AcceptInviteData,
  InviteData,
  InviteInboxData,
} from "./models/collaborators.types";
import api from "./client";
import { callApi } from "./utils";

export const listMyInvites = async (): Promise<
  ApiDataResult<InviteInboxData>
> => {
  return callApi(() => api.get("/invites/me"));
};

export const acceptInvite = async (
  inviteId: string,
): Promise<ApiDataResult<AcceptInviteData>> => {
  return callApi(() => api.post(`/invites/${inviteId}/accept`));
};

export const declineInvite = async (
  inviteId: string,
): Promise<ApiDataResult<InviteData>> => {
  return callApi(() => api.post(`/invites/${inviteId}/decline`));
};
