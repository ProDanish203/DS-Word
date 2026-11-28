import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import {
  documentCommentSeenSelect,
  documentCommentSelect,
  type DocumentCommentDbRecord,
  type DocumentCommentSeenRecord,
} from "../../common/queries/comment.query";
import type { UserPublicDbRecord } from "../../common/queries/user.query";
import { userPublicSelect } from "../../common/queries/user.query";
import { PrismaService } from "../../common/services/prisma.service";
import { StorageService } from "../../common/storage/storage.service";
import {
  assertCanCommentOnDocument,
  assertCanViewDocument,
  assertDocumentNotTrashed,
  loadDocumentAccess,
} from "../../common/utils/document-access.utils";
import { assertDefined, throwError } from "../../common/utils/helpers.utils";
import { resolveUserPicture } from "../../common/utils/picture.utils";
import type { CreateCommentDto, ResolveCommentDto } from "./dto/comments.dto";

export type PublicUser = {
  id: string;
  name: string | null;
  bio: string | null;
  picture: string | null;
};

export type CommentSeenViewer = {
  seenAt: Date;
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
  resolvedAt: Date | null;
  resolvedBy: PublicUser | null;
  createdAt: Date;
  updatedAt: Date;
  author: PublicUser;
  replies: CommentNode[];
  seenBy?: CommentSeenViewer[];
};

@Injectable()
export class CommentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  async list(userId: string, documentId: string) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanViewDocument(access);

      const comments = await this.prisma.client.documentComment.findMany({
        where: { documentId },
        select: documentCommentSelect,
        orderBy: { createdAt: "asc" },
      });

      const authorCommentIds = comments
        .filter((c) => c.authorId === userId && !c.deletedAt)
        .map((c) => c.id);

      const seenMap = await this.loadSeenForAuthor(authorCommentIds);

      const threads = this.buildCommentTree(comments, userId, seenMap);

      return {
        success: true as const,
        message: "Comments retrieved",
        data: { threads },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async create(
    userId: string,
    documentId: string,
    dto: CreateCommentDto,
  ): Promise<{
    success: true;
    message: string;
    data: { comment: CommentNode };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanCommentOnDocument(access);

      let parentId: string | null = null;
      if (dto.parentId) {
        const parent = await this.prisma.client.documentComment.findFirst({
          where: { id: dto.parentId, documentId },
          select: { id: true, deletedAt: true },
        });
        assertDefined(parent, "Parent comment not found", HttpStatus.NOT_FOUND);
        if (parent.deletedAt) {
          throwError(
            "Cannot reply to a deleted comment",
            HttpStatus.BAD_REQUEST,
          );
        }
        parentId = parent.id;
      }

      const created = await this.prisma.client.documentComment.create({
        data: {
          documentId,
          authorId: userId,
          parentId,
          body: dto.body.trim(),
        },
        select: documentCommentSelect,
      });

      return {
        success: true as const,
        message: "Comment created",
        data: { comment: this.toCommentNode(created, userId) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async markSeen(userId: string, documentId: string, commentId: string) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanViewDocument(access);
      assertDocumentNotTrashed(access);

      const comment = await this.prisma.client.documentComment.findFirst({
        where: { id: commentId, documentId },
        select: { id: true, authorId: true, deletedAt: true },
      });
      assertDefined(comment, "Comment not found", HttpStatus.NOT_FOUND);
      if (comment.deletedAt) {
        throwError("Comment has been deleted", HttpStatus.GONE);
      }
      if (comment.authorId === userId) {
        return {
          success: true as const,
          message: "Own comments are not tracked as seen",
          data: {},
        };
      }

      await this.prisma.client.documentCommentSeen.upsert({
        where: {
          commentId_userId: { commentId, userId },
        },
        create: { commentId, userId },
        update: { seenAt: new Date() },
      });

      return {
        success: true as const,
        message: "Comment marked as seen",
        data: {},
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async listSeenBy(
    userId: string,
    documentId: string,
    commentId: string,
  ): Promise<{
    success: true;
    message: string;
    data: { seenBy: CommentSeenViewer[] };
  }> {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanViewDocument(access);

      const comment = await this.prisma.client.documentComment.findFirst({
        where: { id: commentId, documentId },
        select: { id: true, authorId: true },
      });
      assertDefined(comment, "Comment not found", HttpStatus.NOT_FOUND);

      if (comment.authorId !== userId) {
        throwError(
          "Only the comment author can view who has seen it",
          HttpStatus.FORBIDDEN,
        );
      }

      const rows = await this.prisma.client.documentCommentSeen.findMany({
        where: { commentId },
        select: documentCommentSeenSelect,
        orderBy: { seenAt: "desc" },
      });

      return {
        success: true as const,
        message: "Viewers retrieved",
        data: { seenBy: this.mapSeenRows(rows) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async resolve(
    userId: string,
    documentId: string,
    commentId: string,
    dto: ResolveCommentDto,
  ) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanViewDocument(access);
      assertDocumentNotTrashed(access);

      const comment = await this.prisma.client.documentComment.findFirst({
        where: { id: commentId, documentId },
        select: { id: true, authorId: true, deletedAt: true, parentId: true },
      });
      assertDefined(comment, "Comment not found", HttpStatus.NOT_FOUND);
      if (comment.deletedAt) {
        throwError("Comment has been deleted", HttpStatus.GONE);
      }

      const canManage =
        comment.authorId === userId ||
        access.role === "OWNER" ||
        access.role === "ADMIN";
      if (!canManage) {
        throwError(
          "Insufficient permission to resolve this comment",
          HttpStatus.FORBIDDEN,
        );
      }

      const updated = await this.prisma.client.documentComment.update({
        where: { id: commentId },
        data: dto.resolved
          ? { resolvedAt: new Date(), resolvedById: userId }
          : { resolvedAt: null, resolvedById: null },
        select: documentCommentSelect,
      });

      return {
        success: true as const,
        message: dto.resolved ? "Comment resolved" : "Comment reopened",
        data: { comment: this.toCommentNode(updated, userId) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async remove(userId: string, documentId: string, commentId: string) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanViewDocument(access);

      const comment = await this.prisma.client.documentComment.findFirst({
        where: { id: commentId, documentId },
        select: { id: true, authorId: true, deletedAt: true },
      });
      assertDefined(comment, "Comment not found", HttpStatus.NOT_FOUND);
      if (comment.deletedAt) {
        throwError("Comment is already deleted", HttpStatus.BAD_REQUEST);
      }

      const isAuthor = comment.authorId === userId;
      const isAdmin = access.role === "OWNER" || access.role === "ADMIN";
      if (!isAuthor && !isAdmin) {
        throwError(
          "Insufficient permission to delete this comment",
          HttpStatus.FORBIDDEN,
        );
      }

      const updated = await this.prisma.client.documentComment.update({
        where: { id: commentId },
        data: { deletedAt: new Date() },
        select: documentCommentSelect,
      });

      return {
        success: true as const,
        message: "Comment deleted",
        data: { comment: this.toCommentNode(updated, userId) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  private async loadSeenForAuthor(commentIds: string[]) {
    if (commentIds.length === 0) {
      return new Map<string, DocumentCommentSeenRecord[]>();
    }

    const rows = await this.prisma.client.documentCommentSeen.findMany({
      where: { commentId: { in: commentIds } },
      select: {
        commentId: true,
        seenAt: true,
        user: { select: userPublicSelect },
      },
      orderBy: { seenAt: "desc" },
    });

    const map = new Map<string, DocumentCommentSeenRecord[]>();
    for (const row of rows) {
      const { commentId, seenAt, user } = row;
      const bucket = map.get(commentId) ?? [];
      bucket.push({ seenAt, user });
      map.set(commentId, bucket);
    }
    return map;
  }

  private buildCommentTree(
    comments: DocumentCommentDbRecord[],
    viewerUserId: string,
    seenMap: Map<string, DocumentCommentSeenRecord[]>,
  ): CommentNode[] {
    const nodes = new Map<string, CommentNode>();

    for (const comment of comments) {
      nodes.set(comment.id, {
        ...this.toCommentNode(comment, viewerUserId),
        replies: [],
        ...(comment.authorId === viewerUserId && seenMap.has(comment.id)
          ? { seenBy: this.mapSeenRows(seenMap.get(comment.id)!) }
          : {}),
      });
    }

    const roots: CommentNode[] = [];
    for (const comment of comments) {
      const node = nodes.get(comment.id)!;
      if (comment.parentId && nodes.has(comment.parentId)) {
        nodes.get(comment.parentId)!.replies.push(node);
      } else if (!comment.parentId) {
        roots.push(node);
      } else {
        roots.push(node);
      }
    }

    return roots;
  }

  private toCommentNode(
    comment: DocumentCommentDbRecord,
    _viewerUserId: string,
  ): CommentNode {
    const isDeleted = Boolean(comment.deletedAt);
    return {
      id: comment.id,
      documentId: comment.documentId,
      authorId: comment.authorId,
      parentId: comment.parentId,
      body: isDeleted ? null : comment.body,
      isDeleted,
      isResolved: Boolean(comment.resolvedAt),
      resolvedAt: comment.resolvedAt,
      resolvedBy: comment.resolvedBy
        ? this.toPublicUser(comment.resolvedBy)
        : null,
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
      author: this.toPublicUser(comment.author),
      replies: [],
    };
  }

  private mapSeenRows(rows: DocumentCommentSeenRecord[]) {
    return rows.map((row) => ({
      seenAt: row.seenAt,
      user: this.toPublicUser(row.user),
    }));
  }

  private toPublicUser(user: UserPublicDbRecord): PublicUser {
    return {
      ...user,
      picture: resolveUserPicture(user.picture, (key) =>
        this.storageService.getImageUrl(key),
      ),
    };
  }

  private rethrow(error: unknown, fallbackStatus: HttpStatus): never {
    if (error instanceof HttpException) throw error;
    const message = error instanceof Error ? error.message : "Unexpected error";
    return throwError(message, fallbackStatus);
  }
}
