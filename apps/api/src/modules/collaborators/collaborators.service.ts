import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { DocumentRole, InviteStatus } from "@ds-word/db";
import {
  collaborationInviteInboxSelect,
  collaborationInviteSelect,
  collaboratorSelect,
} from "../../common/queries/collaborator.query";
import type { UserPublicDbRecord } from "../../common/queries/user.query";
import { userPublicSelect } from "../../common/queries/user.query";
import { PrismaService } from "../../common/services/prisma.service";
import { StorageService } from "../../common/storage/storage.service";
import {
  assertCanManageCollaborators,
  assertCanViewDocument,
  assertDocumentNotTrashed,
  assertIsDocumentOwner,
  loadDocumentAccess,
} from "../../common/utils/document-access.utils";
import { assertDefined, throwError } from "../../common/utils/helpers.utils";
import { resolveUserPicture } from "../../common/utils/picture.utils";
import type { TransferDocumentOwnershipDto } from "../documents/dto/documents.dto";
import type {
  AddCollaboratorDto,
  ExtendInviteDto,
  ListCollaboratorsQueryDto,
  UpdateCollaboratorRoleDto,
} from "./dto/collaborators.dto";

const INVITE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class CollaboratorsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  async listCollaborators(
    userId: string,
    documentId: string,
    query: ListCollaboratorsQueryDto,
  ) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanViewDocument(access);

      const [owner, collaborators] = await this.prisma.client.$transaction([
        this.prisma.client.user.findUnique({
          where: { id: access.createdById },
          select: userPublicSelect,
        }),
        this.prisma.client.documentCollaborator.findMany({
          where: { documentId },
          select: collaboratorSelect,
          orderBy: { createdAt: "asc" },
        }),
      ]);
      assertDefined(owner, "Owner not found", HttpStatus.NOT_FOUND);

      let pendingInvites: Awaited<
        ReturnType<typeof this.prisma.client.collaborationInvite.findMany>
      > = [];
      if (query.includePendingInvites) {
        assertCanManageCollaborators(access);
        pendingInvites = await this.prisma.client.collaborationInvite.findMany({
          where: { documentId, status: InviteStatus.PENDING },
          select: collaborationInviteSelect,
          orderBy: { createdAt: "desc" },
        });
      }

      return {
        success: true as const,
        message: "Collaborators retrieved",
        data: {
          owner: this.toPublicUser(owner),
          collaborators: collaborators.map((row) => ({
            ...row,
            user: this.toPublicUser(row.user),
          })),
          ...(query.includePendingInvites ? { pendingInvites } : {}),
        },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async listDocumentInvites(userId: string, documentId: string) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageCollaborators(access);

      const invites = await this.prisma.client.collaborationInvite.findMany({
        where: { documentId, status: InviteStatus.PENDING },
        select: collaborationInviteSelect,
        orderBy: { createdAt: "desc" },
      });

      return {
        success: true as const,
        message: "Pending invites retrieved",
        data: { invites },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async listMyInvites(userId: string) {
    try {
      const user = await this.prisma.client.user.findUnique({
        where: { id: userId },
        select: { id: true, email: true },
      });
      assertDefined(user, "User not found", HttpStatus.NOT_FOUND);

      const invites = await this.prisma.client.collaborationInvite.findMany({
        where: {
          status: InviteStatus.PENDING,
          OR: [{ inviteeId: userId }, { inviteeEmail: user.email }],
        },
        select: collaborationInviteInboxSelect,
        orderBy: { createdAt: "desc" },
      });

      return {
        success: true as const,
        message: "Your invites retrieved",
        data: { invites },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async acceptInvite(userId: string, inviteId: string) {
    try {
      const invite = await this.prisma.client.collaborationInvite.findUnique({
        where: { id: inviteId },
        select: {
          ...collaborationInviteSelect,
          document: { select: { createdById: true } },
        },
      });
      assertDefined(invite, "Invite not found", HttpStatus.NOT_FOUND);
      await this.assertUserIsInvitee(userId, invite);

      if (invite.status !== InviteStatus.PENDING) {
        throwError("Invite is no longer pending", HttpStatus.BAD_REQUEST);
      }
      this.assertInviteNotExpired(invite.expiresAt);

      if (invite.inviteeId === invite.document.createdById) {
        throwError("Invalid invite", HttpStatus.BAD_REQUEST);
      }

      const existingMember =
        await this.prisma.client.documentCollaborator.findUnique({
          where: {
            documentId_userId: {
              documentId: invite.documentId,
              userId,
            },
          },
          select: { id: true },
        });
      if (existingMember) {
        throwError("You are already a collaborator", HttpStatus.CONFLICT);
      }

      const result = await this.prisma.client.$transaction(async (tx) => {
        const collaborator = await tx.documentCollaborator.create({
          data: {
            documentId: invite.documentId,
            userId,
            role: invite.role,
            invitedById: invite.invitedById,
          },
          select: collaboratorSelect,
        });
        const updatedInvite = await tx.collaborationInvite.update({
          where: { id: inviteId },
          data: {
            status: InviteStatus.ACCEPTED,
            inviteeId: userId,
            respondedAt: new Date(),
          },
          select: collaborationInviteSelect,
        });
        return { collaborator, invite: updatedInvite };
      });

      return {
        success: true as const,
        message: "Invite accepted",
        data: {
          collaborator: {
            ...result.collaborator,
            user: result.collaborator.user
              ? this.toPublicUser(result.collaborator.user)
              : result.collaborator.user,
          },
          invite: result.invite,
        },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async declineInvite(userId: string, inviteId: string) {
    try {
      const invite = await this.prisma.client.collaborationInvite.findUnique({
        where: { id: inviteId },
        select: collaborationInviteSelect,
      });
      assertDefined(invite, "Invite not found", HttpStatus.NOT_FOUND);
      await this.assertUserIsInvitee(userId, invite);

      if (invite.status !== InviteStatus.PENDING) {
        throwError("Invite is no longer pending", HttpStatus.BAD_REQUEST);
      }

      const updated = await this.prisma.client.collaborationInvite.update({
        where: { id: inviteId },
        data: {
          status: InviteStatus.DECLINED,
          inviteeId: userId,
          respondedAt: new Date(),
        },
        select: collaborationInviteSelect,
      });

      return {
        success: true as const,
        message: "Invite declined",
        data: { invite: updated },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async extendInvite(
    userId: string,
    documentId: string,
    inviteId: string,
    dto: ExtendInviteDto,
  ) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageCollaborators(access);

      const invite = await this.prisma.client.collaborationInvite.findFirst({
        where: { id: inviteId, documentId },
        select: { id: true, status: true },
      });
      assertDefined(invite, "Invite not found", HttpStatus.NOT_FOUND);
      if (invite.status !== InviteStatus.PENDING) {
        throwError(
          "Only pending invites can be extended",
          HttpStatus.BAD_REQUEST,
        );
      }

      const expiresAt = new Date(dto.expiresAt);
      if (Number.isNaN(expiresAt.getTime())) {
        throwError("Invalid expiresAt", HttpStatus.BAD_REQUEST);
      }

      const updated = await this.prisma.client.collaborationInvite.update({
        where: { id: inviteId },
        data: { expiresAt },
        select: collaborationInviteSelect,
      });

      return {
        success: true as const,
        message: "Invite expiration updated",
        data: { invite: updated },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async resendInvite(userId: string, documentId: string, inviteId: string) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageCollaborators(access);

      const invite = await this.prisma.client.collaborationInvite.findFirst({
        where: { id: inviteId, documentId },
        select: { id: true, status: true },
      });
      assertDefined(invite, "Invite not found", HttpStatus.NOT_FOUND);
      if (invite.status !== InviteStatus.PENDING) {
        throwError(
          "Only pending invites can be resent",
          HttpStatus.BAD_REQUEST,
        );
      }

      const expiresAt = new Date(Date.now() + INVITE_TTL_MS);
      const updated = await this.prisma.client.collaborationInvite.update({
        where: { id: inviteId },
        data: { expiresAt },
        select: collaborationInviteSelect,
      });

      return {
        success: true as const,
        message: "Invite expiration renewed",
        data: { invite: updated },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async transferOwnership(
    userId: string,
    documentId: string,
    dto: TransferDocumentOwnershipDto,
  ) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertIsDocumentOwner(access);
      assertDocumentNotTrashed(access);

      if (dto.newOwnerUserId === userId) {
        throwError("You already own this document", HttpStatus.BAD_REQUEST);
      }

      const target = await this.prisma.client.documentCollaborator.findUnique({
        where: {
          documentId_userId: {
            documentId,
            userId: dto.newOwnerUserId,
          },
        },
        select: { id: true, role: true },
      });
      assertDefined(
        target,
        "New owner must be an existing collaborator",
        HttpStatus.BAD_REQUEST,
      );
      if (target.role !== DocumentRole.ADMIN) {
        throwError(
          "New owner must have the ADMIN collaborator role",
          HttpStatus.BAD_REQUEST,
        );
      }

      await this.prisma.client.$transaction(async (tx) => {
        await tx.document.update({
          where: { id: documentId },
          data: { createdById: dto.newOwnerUserId },
        });
        await tx.documentCollaborator.delete({ where: { id: target.id } });
        await tx.documentCollaborator.create({
          data: {
            documentId,
            userId,
            role: DocumentRole.ADMIN,
            invitedById: dto.newOwnerUserId,
          },
        });
      });

      return {
        success: true as const,
        message: "Ownership transferred",
        data: { newOwnerUserId: dto.newOwnerUserId },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async add(userId: string, documentId: string, dto: AddCollaboratorDto) {
    try {
      if (!dto.userId && !dto.inviteeEmail) {
        throwError("Provide userId or inviteeEmail", HttpStatus.BAD_REQUEST);
      }
      if (dto.userId && dto.inviteeEmail) {
        throwError(
          "Provide either userId or inviteeEmail, not both",
          HttpStatus.BAD_REQUEST,
        );
      }

      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageCollaborators(access);

      if (dto.userId) {
        if (dto.userId === access.createdById) {
          throwError(
            "Document owner is already a member",
            HttpStatus.BAD_REQUEST,
          );
        }
        if (dto.userId === userId) {
          throwError("You cannot add yourself", HttpStatus.BAD_REQUEST);
        }

        const targetUser = await this.prisma.client.user.findUnique({
          where: { id: dto.userId },
          select: { id: true },
        });
        assertDefined(targetUser, "User not found", HttpStatus.NOT_FOUND);

        const existing =
          await this.prisma.client.documentCollaborator.findUnique({
            where: {
              documentId_userId: { documentId, userId: dto.userId },
            },
            select: { id: true },
          });
        if (existing) {
          throwError("User is already a collaborator", HttpStatus.CONFLICT);
        }

        const collaborator =
          await this.prisma.client.documentCollaborator.create({
            data: {
              documentId,
              userId: dto.userId,
              role: dto.role,
              invitedById: userId,
            },
            select: collaboratorSelect,
          });

        return {
          success: true as const,
          message: "Collaborator added",
          data: { collaborator },
        };
      }

      const normalizedEmail = dto.inviteeEmail!.trim().toLowerCase();

      const pendingInvite =
        await this.prisma.client.collaborationInvite.findFirst({
          where: {
            documentId,
            inviteeEmail: normalizedEmail,
            status: InviteStatus.PENDING,
          },
          select: { id: true },
        });
      if (pendingInvite) {
        throwError(
          "A pending invite already exists for this email",
          HttpStatus.CONFLICT,
        );
      }

      const invitee = await this.prisma.client.user.findUnique({
        where: { email: normalizedEmail },
        select: { id: true },
      });

      if (invitee) {
        if (invitee.id === access.createdById) {
          throwError(
            "Document owner is already a member",
            HttpStatus.BAD_REQUEST,
          );
        }
        const existingMember =
          await this.prisma.client.documentCollaborator.findUnique({
            where: {
              documentId_userId: { documentId, userId: invitee.id },
            },
            select: { id: true },
          });
        if (existingMember) {
          throwError("User is already a collaborator", HttpStatus.CONFLICT);
        }
      }

      const invite = await this.prisma.client.collaborationInvite.create({
        data: {
          documentId,
          role: dto.role,
          invitedById: userId,
          inviteeEmail: normalizedEmail,
          inviteeId: invitee?.id ?? null,
          status: InviteStatus.PENDING,
          expiresAt: new Date(Date.now() + INVITE_TTL_MS),
        },
        select: collaborationInviteSelect,
      });

      return {
        success: true as const,
        message: "Collaboration invite created",
        data: { invite },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async updateRole(
    userId: string,
    documentId: string,
    collaboratorId: string,
    dto: UpdateCollaboratorRoleDto,
  ) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageCollaborators(access);

      const existing = await this.prisma.client.documentCollaborator.findFirst({
        where: { id: collaboratorId, documentId },
        select: { id: true, userId: true },
      });
      assertDefined(existing, "Collaborator not found", HttpStatus.NOT_FOUND);

      if (existing.userId === access.createdById) {
        throwError("Cannot change the owner's role", HttpStatus.BAD_REQUEST);
      }

      const collaborator = await this.prisma.client.documentCollaborator.update(
        {
          where: { id: collaboratorId },
          data: { role: dto.role },
          select: collaboratorSelect,
        },
      );

      return {
        success: true as const,
        message: "Collaborator role updated",
        data: { collaborator },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async remove(userId: string, documentId: string, collaboratorId: string) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageCollaborators(access);

      const existing = await this.prisma.client.documentCollaborator.findFirst({
        where: { id: collaboratorId, documentId },
        select: { id: true, userId: true },
      });
      assertDefined(existing, "Collaborator not found", HttpStatus.NOT_FOUND);

      if (existing.userId === access.createdById) {
        throwError("Cannot remove the document owner", HttpStatus.BAD_REQUEST);
      }

      await this.prisma.client.documentCollaborator.delete({
        where: { id: collaboratorId },
      });

      return {
        success: true as const,
        message: "Collaborator removed",
        data: {},
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async revokeInvite(userId: string, documentId: string, inviteId: string) {
    try {
      const access = await loadDocumentAccess(
        this.prisma.client,
        userId,
        documentId,
      );
      assertCanManageCollaborators(access);

      const invite = await this.prisma.client.collaborationInvite.findFirst({
        where: { id: inviteId, documentId },
        select: { id: true, status: true },
      });
      assertDefined(invite, "Invite not found", HttpStatus.NOT_FOUND);

      if (invite.status !== InviteStatus.PENDING) {
        throwError(
          "Only pending invites can be revoked",
          HttpStatus.BAD_REQUEST,
        );
      }

      const revoked = await this.prisma.client.collaborationInvite.update({
        where: { id: inviteId },
        data: {
          status: InviteStatus.REVOKED,
          respondedAt: new Date(),
        },
        select: collaborationInviteSelect,
      });

      return {
        success: true as const,
        message: "Invite revoked",
        data: { invite: revoked },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  private async assertUserIsInvitee(
    userId: string,
    invite: {
      inviteeId: string | null;
      inviteeEmail: string | null;
    },
  ): Promise<void> {
    if (invite.inviteeId && invite.inviteeId === userId) return;

    const user = await this.prisma.client.user.findUnique({
      where: { id: userId },
      select: { email: true },
    });
    assertDefined(user, "User not found", HttpStatus.NOT_FOUND);

    const normalizedInviteEmail = invite.inviteeEmail?.trim().toLowerCase();
    if (
      normalizedInviteEmail &&
      normalizedInviteEmail === user.email.toLowerCase()
    ) {
      return;
    }

    throwError("This invite is not addressed to you", HttpStatus.FORBIDDEN);
  }

  private assertInviteNotExpired(expiresAt: Date | null): void {
    if (expiresAt && expiresAt.getTime() < Date.now()) {
      throwError("Invite has expired", HttpStatus.GONE);
    }
  }

  private toPublicUser(user: UserPublicDbRecord) {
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
