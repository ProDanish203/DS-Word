import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import {
  ApiBearerAuth,
  ApiBody,
  ApiConsumes,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { UserRole } from "@ds-word/db";
import { User } from "../../common/decorators/user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { AuthGuard } from "../../common/guards/auth.guard";
import { UpdateProfileDto } from "./dto/users.dto";
import { UsersService } from "./users.service";
import { profilePictureUploadOptions } from "./users-upload.config";

@ApiTags("users")
@ApiBearerAuth()
@Controller("users")
@UseGuards(AuthGuard)
@Roles(...Object.values(UserRole))
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get("me")
  @ApiOperation({ summary: "Current user profile" })
  getProfile(@User("id") userId: string) {
    return this.usersService.getProfile(userId);
  }

  @Patch("me")
  @ApiOperation({ summary: "Update name and/or bio" })
  updateProfile(
    @User("id") userId: string,
    @Body() dto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(userId, dto);
  }

  @Patch("me/profile-picture")
  @ApiOperation({ summary: "Upload or replace profile picture (S3)" })
  @ApiConsumes("multipart/form-data")
  @ApiBody({
    schema: {
      type: "object",
      required: ["file"],
      properties: {
        file: { type: "string", format: "binary" },
      },
    },
  })
  @UseInterceptors(FileInterceptor("file", profilePictureUploadOptions))
  updateProfilePicture(
    @User("id") userId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
  ) {
    return this.usersService.updateProfilePicture(userId, file);
  }

  @Delete("me/profile-picture")
  @ApiOperation({ summary: "Remove profile picture" })
  deleteProfilePicture(@User("id") userId: string) {
    return this.usersService.deleteProfilePicture(userId);
  }

  @Get(":id")
  @ApiOperation({ summary: "Public profile for a user by id" })
  getUserById(@Param("id") id: string) {
    return this.usersService.getUserById(id);
  }
}