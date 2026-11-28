import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@ds-word/db";
import { User } from "../../common/decorators/user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { AuthGuard } from "../../common/guards/auth.guard";
import { CollaboratorsService } from "./collaborators.service";
import {
  AddCollaboratorDto,
  ListCollaboratorsQueryDto,
  UpdateCollaboratorRoleDto,
} from "./dto/collaborators.dto";

@ApiTags("collaborators")
@ApiBearerAuth()
@Controller("documents/:documentId/collaborators")
@UseGuards(AuthGuard)
@Roles(...Object.values(UserRole))
export class CollaboratorsController {
  constructor(private readonly collaboratorsService: CollaboratorsService) {}

  @Get()
  @ApiOperation({ summary: "List document owner and collaborators" })
  list(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Query() query: ListCollaboratorsQueryDto,
  ) {
    return this.collaboratorsService.listCollaborators(
      userId,
      documentId,
      query,
    );
  }

  @Post()
  @ApiOperation({ summary: "Add a collaborator or send an email invite" })
  add(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Body() dto: AddCollaboratorDto,
  ) {
    return this.collaboratorsService.add(userId, documentId, dto);
  }

  @Patch(":collaboratorId")
  @ApiOperation({ summary: "Update a collaborator's role" })
  updateRole(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("collaboratorId") collaboratorId: string,
    @Body() dto: UpdateCollaboratorRoleDto,
  ) {
    return this.collaboratorsService.updateRole(
      userId,
      documentId,
      collaboratorId,
      dto,
    );
  }

  @Delete(":collaboratorId")
  @ApiOperation({ summary: "Remove a collaborator" })
  remove(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("collaboratorId") collaboratorId: string,
  ) {
    return this.collaboratorsService.remove(userId, documentId, collaboratorId);
  }
}
