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
import {
  CreateDocumentDto,
  DuplicateDocumentDto,
  ListDocumentsQueryDto,
  MoveDocumentFolderDto,
  UpdateDocumentContentDto,
  UpdateDocumentNameDto,
} from "./dto/documents.dto";
import { DocumentsService } from "./documents.service";

@ApiTags("documents")
@ApiBearerAuth()
@Controller("documents")
@UseGuards(AuthGuard)
@Roles(...Object.values(UserRole))
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Get()
  @ApiOperation({ summary: "List documents you own or collaborate on" })
  list(@User("id") userId: string, @Query() query: ListDocumentsQueryDto) {
    return this.documentsService.list(userId, query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Get document by id (includes content)" })
  getById(@User("id") userId: string, @Param("id") documentId: string) {
    return this.documentsService.getById(userId, documentId);
  }

  @Post()
  @ApiOperation({ summary: "Create a document" })
  create(@User("id") userId: string, @Body() dto: CreateDocumentDto) {
    return this.documentsService.create(userId, dto);
  }

  @Post(":id/restore")
  @ApiOperation({ summary: "Restore a document from trash" })
  restore(@User("id") userId: string, @Param("id") documentId: string) {
    return this.documentsService.restore(userId, documentId);
  }

  @Post(":id/duplicate")
  @ApiOperation({ summary: "Duplicate a document into your library" })
  duplicate(
    @User("id") userId: string,
    @Param("id") documentId: string,
    @Body() dto: DuplicateDocumentDto,
  ) {
    return this.documentsService.duplicate(userId, documentId, dto);
  }

  @Patch(":id/folder")
  @ApiOperation({ summary: "Move document to a folder (or library root)" })
  moveFolder(
    @User("id") userId: string,
    @Param("id") documentId: string,
    @Body() dto: MoveDocumentFolderDto,
  ) {
    return this.documentsService.moveFolder(userId, documentId, dto);
  }

  @Patch(":id/name")
  @ApiOperation({ summary: "Update document title" })
  updateName(
    @User("id") userId: string,
    @Param("id") documentId: string,
    @Body() dto: UpdateDocumentNameDto,
  ) {
    return this.documentsService.updateName(userId, documentId, dto);
  }

  @Patch(":id/content")
  @ApiOperation({ summary: "Update document editor content" })
  updateContent(
    @User("id") userId: string,
    @Param("id") documentId: string,
    @Body() dto: UpdateDocumentContentDto,
  ) {
    return this.documentsService.updateContent(userId, documentId, dto);
  }

  @Delete(":id/permanent")
  @ApiOperation({ summary: "Permanently delete a trashed document" })
  permanentDelete(@User("id") userId: string, @Param("id") documentId: string) {
    return this.documentsService.permanentDelete(userId, documentId);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Move document to trash" })
  delete(@User("id") userId: string, @Param("id") documentId: string) {
    return this.documentsService.delete(userId, documentId);
  }
}
