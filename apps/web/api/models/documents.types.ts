import type {
  DocumentStatus,
  EditorDocumentJson,
  IsoDateString,
  PaginationInfo,
} from "./common.types";

export type DocumentSummary = {
  id: string;
  name: string;
  status: DocumentStatus;
  createdById: string;
  folderId: string | null;
  deletedAt: IsoDateString | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
};

export type DocumentDetail = DocumentSummary & {
  content: EditorDocumentJson | null;
};

export type DocumentData = {
  document: DocumentSummary;
};

export type DocumentDetailData = {
  document: DocumentDetail;
};

export type DocumentListData = {
  documents: DocumentSummary[];
  pagination: PaginationInfo;
};

export type ListDocumentsParams = {
  status?: DocumentStatus;
  folderId?: string;
  page?: number;
  limit?: number;
};

export type CreateDocumentInput = {
  name: string;
  folderId?: string;
};

export type UpdateDocumentNameInput = {
  name: string;
};

export type UpdateDocumentContentInput = {
  content: EditorDocumentJson;
};

export type MoveDocumentFolderInput = {
  folderId?: string | null;
};

export type DuplicateDocumentInput = {
  name?: string;
  folderId?: string;
};
