import {
  Body,
  Controller,
  Delete,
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
import { CommentsService } from "./comments.service";
import { CreateCommentDto, ResolveCommentDto } from "./dto/comments.dto";

@ApiTags("comments")
@ApiBearerAuth()
@Controller("documents/:documentId/comments")
@UseGuards(AuthGuard)
@Roles(...Object.values(UserRole))
export class CommentsController {
  constructor(private readonly commentsService: CommentsService) {}

  @Get()
  @ApiOperation({ summary: "List comment threads on a document" })
  list(@User("id") userId: string, @Param("documentId") documentId: string) {
    return this.commentsService.list(userId, documentId);
  }

  @Post()
  @ApiOperation({ summary: "Create a top-level comment or reply" })
  create(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Body() dto: CreateCommentDto,
  ) {
    return this.commentsService.create(userId, documentId, dto);
  }

  @Post(":commentId/seen")
  @ApiOperation({ summary: "Record that the current user viewed a comment" })
  markSeen(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("commentId") commentId: string,
  ) {
    return this.commentsService.markSeen(userId, documentId, commentId);
  }

  @Get(":commentId/seen-by")
  @ApiOperation({ summary: "List who has seen a comment (author only)" })
  listSeenBy(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("commentId") commentId: string,
  ) {
    return this.commentsService.listSeenBy(userId, documentId, commentId);
  }

  @Patch(":commentId/resolve")
  @ApiOperation({ summary: "Mark a comment resolved or reopen it" })
  resolve(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("commentId") commentId: string,
    @Body() dto: ResolveCommentDto,
  ) {
    return this.commentsService.resolve(userId, documentId, commentId, dto);
  }

  @Delete(":commentId")
  @ApiOperation({ summary: "Soft-delete a comment" })
  remove(
    @User("id") userId: string,
    @Param("documentId") documentId: string,
    @Param("commentId") commentId: string,
  ) {
    return this.commentsService.remove(userId, documentId, commentId);
  }
}
