import { HttpStatus } from "@nestjs/common";
import type { DocumentRole } from "@ds-word/db";
import type { PrismaClient } from "@ds-word/db";
import { assertDefined, throwError } from "./helpers.utils";

export type EffectiveDocumentRole = "OWNER" | DocumentRole;

const EDIT_ROLES: ReadonlySet<EffectiveDocumentRole> = new Set([
  "OWNER",
  "ADMIN",
  "EDITOR",
]);

const ADMIN_ROLES: ReadonlySet<EffectiveDocumentRole> = new Set([
  "OWNER",
  "ADMIN",
]);

const VIEW_ROLES: ReadonlySet<EffectiveDocumentRole> = new Set([
  "OWNER",
  "ADMIN",
  "EDITOR",
  "COMMENTOR",
  "VIEWER",
]);

const COMMENT_ROLES: ReadonlySet<EffectiveDocumentRole> = new Set([
  "OWNER",
  "ADMIN",
  "EDITOR",
  "COMMENTOR",
]);

export type DocumentAccessContext = {
  documentId: string;
  createdById: string;
  status: string;
  deletedAt: Date | null;
  role: EffectiveDocumentRole;
};

export async function loadDocumentAccess(
  prisma: PrismaClient,
  userId: string,
  documentId: string,
): Promise<DocumentAccessContext> {
  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: {
      id: true,
      createdById: true,
      status: true,
      deletedAt: true,
    },
  });
  assertDefined(document, "Document not found", HttpStatus.NOT_FOUND);

  if (document.createdById === userId) {
    return {
      documentId: document.id,
      createdById: document.createdById,
      status: document.status,
      deletedAt: document.deletedAt,
      role: "OWNER",
    };
  }

  const membership = await prisma.documentCollaborator.findUnique({
    where: {
      documentId_userId: { documentId, userId },
    },
    select: { role: true },
  });
  assertDefined(
    membership,
    "You do not have access to this document",
    HttpStatus.FORBIDDEN,
  );

  return {
    documentId: document.id,
    createdById: document.createdById,
    status: document.status,
    deletedAt: document.deletedAt,
    role: membership.role,
  };
}

export function assertDocumentNotTrashed(access: DocumentAccessContext): void {
  if (access.status === "TRASHED" || access.deletedAt) {
    throwError("Document is in trash", HttpStatus.GONE);
  }
}

export function assertCanEditDocument(access: DocumentAccessContext): void {
  assertDocumentNotTrashed(access);
  if (!EDIT_ROLES.has(access.role)) {
    throwError(
      "Insufficient permission to edit this document",
      HttpStatus.FORBIDDEN,
    );
  }
}

export function assertCanManageCollaborators(
  access: DocumentAccessContext,
): void {
  assertDocumentNotTrashed(access);
  if (!ADMIN_ROLES.has(access.role)) {
    throwError(
      "Insufficient permission to manage collaborators",
      HttpStatus.FORBIDDEN,
    );
  }
}

export function assertCanDeleteDocument(access: DocumentAccessContext): void {
  assertDocumentNotTrashed(access);
  if (!ADMIN_ROLES.has(access.role)) {
    throwError(
      "Insufficient permission to delete this document",
      HttpStatus.FORBIDDEN,
    );
  }
}

export function assertCanViewDocument(access: DocumentAccessContext): void {
  if (!VIEW_ROLES.has(access.role)) {
    throwError(
      "Insufficient permission to view this document",
      HttpStatus.FORBIDDEN,
    );
  }
}

export function assertCanCommentOnDocument(
  access: DocumentAccessContext,
): void {
  assertDocumentNotTrashed(access);
  if (!COMMENT_ROLES.has(access.role)) {
    throwError(
      "Insufficient permission to comment on this document",
      HttpStatus.FORBIDDEN,
    );
  }
}

export function assertIsDocumentOwner(access: DocumentAccessContext): void {
  if (access.role !== "OWNER") {
    throwError(
      "Only the document owner can perform this action",
      HttpStatus.FORBIDDEN,
    );
  }
}

export function assertCanManageTrashDocument(
  access: DocumentAccessContext,
): void {
  if (!ADMIN_ROLES.has(access.role)) {
    throwError(
      "Insufficient permission to manage trashed documents",
      HttpStatus.FORBIDDEN,
    );
  }
}

export function assertDocumentIsTrashed(access: DocumentAccessContext): void {
  if (access.status !== "TRASHED" && !access.deletedAt) {
    throwError("Document is not in trash", HttpStatus.BAD_REQUEST);
  }
}
