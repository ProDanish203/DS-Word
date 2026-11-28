import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { DocumentStatus, Prisma } from "@ds-word/db";
import {
  documentDetailSelect,
  type DocumentDetailRecord,
  documentSummarySelect,
  type DocumentSummaryRecord,
} from "../../common/queries/document.query";
import { PrismaService } from "../../common/services/prisma.service";
import {
  buildPagination,
  normalizePagination,
} from "../../common/utils/pagination.utils";
import {
  assertCanDeleteDocument,
  assertCanEditDocument,
  assertCanManageTrashDocument,
  assertCanViewDocument,
  assertDocumentIsTrashed,
  assertDocumentNotTrashed,
  loadDocumentAccess,
} from "../../common/utils/document-access.utils";
import { assertDefined, throwError } from "../../common/utils/helpers.utils";
import type { PaginationInfo } from "../../common/types/index.types";
import type {
  CreateDocumentDto,
  DuplicateDocumentDto,
  ListDocumentsQueryDto,
  MoveDocumentFolderDto,
  UpdateDocumentContentDto,
  UpdateDocumentNameDto,
} from "./dto/documents.dto";

const emptyEditorDoc = { type: "doc", content: [] };

@Injectable()
export class DocumentsService {
  constructor(private readonly prisma: PrismaService) {}

  async getById(
    userId: string,
    documentId: string,
  ): Promise<{
    success: true;
    message: string;
    data: { document: DocumentDetailRecord };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanViewDocument(access);

      const document = await this.prisma.client.document.findUnique({
        where: { id: documentId },
        select: documentDetailSelect,
      });
      assertDefined(document, "Document not found", HttpStatus.NOT_FOUND);

      return {
        success: true as const,
        message: "Document retrieved",
        data: { document },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async list(
    userId: string,
    query: ListDocumentsQueryDto,
  ): Promise<{
    success: true;
    message: string;
    data: {
      documents: DocumentSummaryRecord[];
      pagination: PaginationInfo;
    };
  }> {
    try {
      const { page, limit, skip, take } = normalizePagination(
        query.page,
        query.limit,
      );

      const folderFilter =
        query.folderId === undefined
          ? undefined
          : query.folderId === "root"
            ? null
            : query.folderId;

      if (typeof folderFilter === "string") {
        const folder = await this.prisma.client.folder.findFirst({
          where: { id: folderFilter, ownerId: userId },
          select: { id: true },
        });
        assertDefined(folder, "Folder not found", HttpStatus.NOT_FOUND);
      }

      const statusFilter = query.status ?? { not: DocumentStatus.TRASHED };

      const where = {
        OR: [{ createdById: userId }, { collaborators: { some: { userId } } }],
        status: statusFilter,
        ...(folderFilter !== undefined ? { folderId: folderFilter } : {}),
      };

      const [totalCount, documents] = await this.prisma.client.$transaction([
        this.prisma.client.document.count({ where }),
        this.prisma.client.document.findMany({
          where,
          select: documentSummarySelect,
          orderBy: { updatedAt: "desc" },
          skip,
          take,
        }),
      ]);

      return {
        success: true as const,
        message: "Documents retrieved",
        data: {
          documents,
          pagination: buildPagination(totalCount, page, limit),
        },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async create(
    userId: string,
    dto: CreateDocumentDto,
  ): Promise<{
    success: true;
    message: string;
    data: { document: DocumentDetailRecord };
  }> {
    try {
      if (dto.folderId) {
        const folder = await this.prisma.client.folder.findFirst({
          where: { id: dto.folderId, ownerId: userId },
          select: { id: true },
        });
        assertDefined(folder, "Folder not found", HttpStatus.NOT_FOUND);
      }

      const document = await this.prisma.client.document.create({
        data: {
          name: dto.name,
          createdById: userId,
          folderId: dto.folderId ?? null,
          content: emptyEditorDoc as Prisma.InputJsonValue,
          status: DocumentStatus.DRAFT,
        },
        select: documentDetailSelect,
      });

      return {
        success: true as const,
        message: "Document created",
        data: { document },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async updateName(
    userId: string,
    documentId: string,
    dto: UpdateDocumentNameDto,
  ): Promise<{
    success: true;
    message: string;
    data: { document: DocumentSummaryRecord };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanEditDocument(access);

      const document = await this.prisma.client.document.update({
        where: { id: documentId },
        data: { name: dto.name },
        select: documentSummarySelect,
      });

      return {
        success: true as const,
        message: "Document name updated",
        data: { document },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async updateContent(
    userId: string,
    documentId: string,
    dto: UpdateDocumentContentDto,
  ): Promise<{
    success: true;
    message: string;
    data: { document: DocumentDetailRecord };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanEditDocument(access);

      const document = await this.prisma.client.document.update({
        where: { id: documentId },
        data: {
          content: dto.content as Prisma.InputJsonValue,
          status: DocumentStatus.ACTIVE,
        },
        select: documentDetailSelect,
      });

      return {
        success: true as const,
        message: "Document content updated",
        data: { document },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async restore(
    userId: string,
    documentId: string,
  ): Promise<{
    success: true;
    message: string;
    data: { document: DocumentSummaryRecord };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageTrashDocument(access);
      assertDocumentIsTrashed(access);

      const document = await this.prisma.client.document.update({
        where: { id: documentId },
        data: {
          status: DocumentStatus.DRAFT,
          deletedAt: null,
        },
        select: documentSummarySelect,
      });

      return {
        success: true as const,
        message: "Document restored",
        data: { document },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async permanentDelete(userId: string, documentId: string) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageTrashDocument(access);
      assertDocumentIsTrashed(access);

      await this.prisma.client.document.delete({
        where: { id: documentId },
      });

      return {
        success: true as const,
        message: "Document permanently deleted",
        data: {},
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async moveFolder(
    userId: string,
    documentId: string,
    dto: MoveDocumentFolderDto,
  ): Promise<{
    success: true;
    message: string;
    data: { document: DocumentSummaryRecord };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanEditDocument(access);

      const folderId = dto.folderId ?? null;
      if (folderId) {
        const folder = await this.prisma.client.folder.findFirst({
          where: { id: folderId, ownerId: userId },
          select: { id: true },
        });
        assertDefined(folder, "Folder not found", HttpStatus.NOT_FOUND);
      }

      const document = await this.prisma.client.document.update({
        where: { id: documentId },
        data: { folderId },
        select: documentSummarySelect,
      });

      return {
        success: true as const,
        message: "Document moved",
        data: { document },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async duplicate(
    userId: string,
    documentId: string,
    dto: DuplicateDocumentDto,
  ): Promise<{
    success: true;
    message: string;
    data: { document: DocumentDetailRecord };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanViewDocument(access);
      assertDocumentNotTrashed(access);

      const source = await this.prisma.client.document.findUnique({
        where: { id: documentId },
        select: documentDetailSelect,
      });
      assertDefined(source, "Document not found", HttpStatus.NOT_FOUND);

      const targetFolderId = dto.folderId ?? null;
      if (targetFolderId) {
        const folder = await this.prisma.client.folder.findFirst({
          where: { id: targetFolderId, ownerId: userId },
          select: { id: true },
        });
        assertDefined(folder, "Folder not found", HttpStatus.NOT_FOUND);
      }

      const copyName =
        dto.name?.trim() || `Copy of ${source.name}`.slice(0, 200);

      const document = await this.prisma.client.document.create({
        data: {
          name: copyName,
          createdById: userId,
          folderId: targetFolderId,
          content: source.content ?? (emptyEditorDoc as Prisma.InputJsonValue),
          status:
            source.status === DocumentStatus.ACTIVE
              ? DocumentStatus.ACTIVE
              : DocumentStatus.DRAFT,
        },
        select: documentDetailSelect,
      });

      return {
        success: true as const,
        message: "Document duplicated",
        data: { document },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async delete(
    userId: string,
    documentId: string,
  ): Promise<{
    success: true;
    message: string;
    data: { document: DocumentSummaryRecord };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanDeleteDocument(access);

      const document = await this.prisma.client.document.update({
        where: { id: documentId },
        data: {
          status: DocumentStatus.TRASHED,
          deletedAt: new Date(),
        },
        select: documentSummarySelect,
      });

      return {
        success: true as const,
        message: "Document moved to trash",
        data: { document },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  private rethrow(error: unknown, fallbackStatus: HttpStatus): never {
    if (error instanceof HttpException) throw error;
    const message = error instanceof Error ? error.message : "Unexpected error";
    return throwError(message, fallbackStatus);
  }
}
