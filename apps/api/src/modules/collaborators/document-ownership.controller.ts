import { Body, Controller, Param, Patch, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { UserRole } from "@ds-word/db";
import { User } from "../../common/decorators/user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { AuthGuard } from "../../common/guards/auth.guard";
import { TransferDocumentOwnershipDto } from "../documents/dto/documents.dto";
import { CollaboratorsService } from "./collaborators.service";

@ApiTags("collaborators")
@ApiBearerAuth()
@Controller("documents/:documentId/ownership")
@UseGuards(AuthGuard)
@Roles(...Object.values(UserRole))
export class DocumentOwnershipController {
  constructor(private readonly collaboratorsService: CollaboratorsService) {}

  @Patch()
  @ApiOperation({
    summary: "Transfer document ownership to an ADMIN collaborator",
  })
  transfer(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Body() dto: TransferDocumentOwnershipDto,
  ) {
    return this.collaboratorsService.transferOwnership(userId, documentId, dto);
  }
}
