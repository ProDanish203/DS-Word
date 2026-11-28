import type { ApiDataResult, ApiResult } from "./types";
import type {
  CommentData,
  CommentSeenByData,
  CommentThreadsData,
  CreateCommentInput,
  ResolveCommentInput,
} from "./models/comments.types";
import api from "./client";
import { callApi, callApiMessage } from "./utils";

export const listComments = async (
  documentId: string,
): Promise<ApiDataResult<CommentThreadsData>> => {
  return callApi(() => api.get(`/documents/${documentId}/comments`));
};

export const createComment = async (
  documentId: string,
  input: CreateCommentInput,
): Promise<ApiDataResult<CommentData>> => {
  return callApi(() => api.post(`/documents/${documentId}/comments`, input));
};

export const markCommentSeen = async (
  documentId: string,
  commentId: string,
): Promise<ApiResult> => {
  return callApiMessage(
    () =>
      api.post(
        `/documents/${documentId}/comments/${commentId}/seen`,
      ) as Promise<{
        data: {
          success: boolean;
          message?: string;
          data?: Record<string, never>;
        };
      }>,
  );
};

export const listCommentSeenBy = async (
  documentId: string,
  commentId: string,
): Promise<ApiDataResult<CommentSeenByData>> => {
  return callApi(() =>
    api.get(`/documents/${documentId}/comments/${commentId}/seen-by`),
  );
};

export const resolveComment = async (
  documentId: string,
  commentId: string,
  input: ResolveCommentInput,
): Promise<ApiDataResult<CommentData>> => {
  return callApi(() =>
    api.patch(`/documents/${documentId}/comments/${commentId}/resolve`, input),
  );
};

export const deleteComment = async (
  documentId: string,
  commentId: string,
): Promise<ApiDataResult<CommentData>> => {
  return callApi(() =>
    api.delete(`/documents/${documentId}/comments/${commentId}`),
  );
};
