import { Controller, Get, Param, Post, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@ds-word/db";
import { User } from "../../common/decorators/user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { AuthGuard } from "../../common/guards/auth.guard";
import { CollaboratorsService } from "./collaborators.service";

@ApiTags("collaborators")
@ApiBearerAuth()
@Controller("invites")
@UseGuards(AuthGuard)
@Roles(...Object.values(UserRole))
export class InvitesController {
  constructor(private readonly collaboratorsService: CollaboratorsService) {}

  @Get("me")
  @ApiOperation({ summary: "List pending invites for the current user" })
  listMine(@User("id") userId: string) {
    return this.collaboratorsService.listMyInvites(userId);
  }

  @Post(":inviteId/accept")
  @ApiOperation({ summary: "Accept a collaboration invite" })
  accept(@User("id") userId: string, @Param("inviteId") inviteId: string) {
    return this.collaboratorsService.acceptInvite(userId, inviteId);
  }

  @Post(":inviteId/decline")
  @ApiOperation({ summary: "Decline a collaboration invite" })
  decline(@User("id") userId: string, @Param("inviteId") inviteId: string) {
    return this.collaboratorsService.declineInvite(userId, inviteId);
  }
}
