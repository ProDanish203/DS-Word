import type { IsoDateString, PublicUser } from "./common.types";

export type CommentSeenViewer = {
  seenAt: IsoDateString;
  user: PublicUser;
};

export type CommentNode = {
  id: string;
  documentId: string;
  authorId: string;
  parentId: string | null;
  body: string | null;
  isDeleted: boolean;
  isResolved: boolean;
  resolvedAt: IsoDateString | null;
  resolvedBy: PublicUser | null;
  createdAt: IsoDateString;
  updatedAt: IsoDateString;
  author: PublicUser;
  replies: CommentNode[];
  seenBy?: CommentSeenViewer[];
};

export type CommentThreadsData = {
  threads: CommentNode[];
};

export type CommentData = {
  comment: CommentNode;
};

export type CommentSeenByData = {
  seenBy: CommentSeenViewer[];
};

export type CreateCommentInput = {
  body: string;
  parentId?: string;
};

export type ResolveCommentInput = {
  resolved: boolean;
};
