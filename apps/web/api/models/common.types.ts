/** ISO-8601 timestamps from the API JSON payloads. */
export type IsoDateString = string;

export type PaginationInfo = {
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
};

export type AuthProvider = "EMAIL" | "GOOGLE";

export type UserRole = "USER" | "ADMIN";

export type DocumentStatus = "DRAFT" | "ACTIVE" | "TRASHED";

export type DocumentRole = "ADMIN" | "EDITOR" | "COMMENTOR" | "VIEWER";

export type InviteStatus =
  "PENDING" | "ACCEPTED" | "DECLINED" | "EXPIRED" | "REVOKED";

export type EditorDocumentJson = Record<string, unknown>;

export type PublicUser = {
  id: string;
  name: string | null;
  bio: string | null;
  picture: string | null;
};
