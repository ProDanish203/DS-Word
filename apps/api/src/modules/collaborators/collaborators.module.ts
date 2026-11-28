import { Module } from "@nestjs/common";
import { CollaboratorsController } from "./collaborators.controller";
import { CollaboratorsService } from "./collaborators.service";
import { DocumentInvitesController } from "./document-invites.controller";
import { DocumentOwnershipController } from "./document-ownership.controller";
import { InvitesController } from "./invites.controller";

@Module({
  controllers: [
    CollaboratorsController,
    DocumentInvitesController,
    DocumentOwnershipController,
    InvitesController,
  ],
  providers: [CollaboratorsService],
})
export class CollaboratorsModule {}
