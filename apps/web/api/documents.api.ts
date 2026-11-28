import type { ApiDataResult, ApiResult } from "./types";
import type {
  CreateDocumentInput,
  DocumentData,
  DocumentDetailData,
  DocumentListData,
  DuplicateDocumentInput,
  ListDocumentsParams,
  MoveDocumentFolderInput,
  UpdateDocumentContentInput,
  UpdateDocumentNameInput,
} from "./models/documents.types";
import api from "./client";
import { callApi, callApiMessage } from "./utils";

export const listDocuments = async (
  params?: ListDocumentsParams,
): Promise<ApiDataResult<DocumentListData>> => {
  return callApi(() => api.get("/documents", { params }));
};

export const getDocument = async (
  documentId: string,
): Promise<ApiDataResult<DocumentDetailData>> => {
  return callApi(() => api.get(`/documents/${documentId}`));
};

export const createDocument = async (
  input: CreateDocumentInput,
): Promise<ApiDataResult<DocumentDetailData>> => {
  return callApi(() => api.post("/documents", input));
};

export const updateDocumentName = async (
  documentId: string,
  input: UpdateDocumentNameInput,
): Promise<ApiDataResult<DocumentData>> => {
  return callApi(() => api.patch(`/documents/${documentId}/name`, input));
};

export const updateDocumentContent = async (
  documentId: string,
  input: UpdateDocumentContentInput,
): Promise<ApiDataResult<DocumentDetailData>> => {
  return callApi(() => api.patch(`/documents/${documentId}/content`, input));
};

export const moveDocumentFolder = async (
  documentId: string,
  input: MoveDocumentFolderInput,
): Promise<ApiDataResult<DocumentData>> => {
  return callApi(() => api.patch(`/documents/${documentId}/folder`, input));
};

export const duplicateDocument = async (
  documentId: string,
  input: DuplicateDocumentInput = {},
): Promise<ApiDataResult<DocumentDetailData>> => {
  return callApi(() => api.post(`/documents/${documentId}/duplicate`, input));
};

export const trashDocument = async (
  documentId: string,
): Promise<ApiDataResult<DocumentData>> => {
  return callApi(() => api.delete(`/documents/${documentId}`));
};

export const restoreDocument = async (
  documentId: string,
): Promise<ApiDataResult<DocumentData>> => {
  return callApi(() => api.post(`/documents/${documentId}/restore`));
};

export const permanentDeleteDocument = async (
  documentId: string,
): Promise<ApiResult> => {
  return callApiMessage(
    () =>
      api.delete(`/documents/${documentId}/permanent`) as Promise<{
        data: {
          success: boolean;
          message?: string;
          data?: Record<string, never>;
        };
      }>,
  );
};
