import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@ds-word/db";
import { User } from "../../common/decorators/user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { AuthGuard } from "../../common/guards/auth.guard";
import { CollaboratorsService } from "./collaborators.service";
import { ExtendInviteDto } from "./dto/collaborators.dto";

@ApiTags("collaborators")
@ApiBearerAuth()
@Controller("documents/:documentId/invites")
@UseGuards(AuthGuard)
@Roles(...Object.values(UserRole))
export class DocumentInvitesController {
  constructor(private readonly collaboratorsService: CollaboratorsService) {}

  @Get()
  @ApiOperation({ summary: "List pending invites for a document" })
  list(@User("id") userId: string, @Param("documentId") documentId: string) {
    return this.collaboratorsService.listDocumentInvites(userId, documentId);
  }

  @Patch(":inviteId")
  @ApiOperation({ summary: "Extend a pending invite expiration" })
  extend(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("inviteId") inviteId: string,
    @Body() dto: ExtendInviteDto,
  ) {
    return this.collaboratorsService.extendInvite(
      userId,
      documentId,
      inviteId,
      dto,
    );
  }

  @Post(":inviteId/resend")
  @ApiOperation({ summary: "Renew invite expiration (default +7 days)" })
  resend(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("inviteId") inviteId: string,
  ) {
    return this.collaboratorsService.resendInvite(userId, documentId, inviteId);
  }

  @Patch(":inviteId/revoke")
  @ApiOperation({ summary: "Revoke a pending collaboration invite" })
  revokeInvite(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("inviteId") inviteId: string,
  ) {
    return this.collaboratorsService.revokeInvite(userId, documentId, inviteId);
  }
}
