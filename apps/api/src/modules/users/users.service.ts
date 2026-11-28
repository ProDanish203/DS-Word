import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import type {
  UserProfileDbRecord,
  UserProfileRecord,
  UserPublicDbRecord,
  UserPublicRecord,
} from "../../common/queries/user.query";
import {
  userProfileSelect,
  userPublicSelect,
} from "../../common/queries/user.query";
import { PrismaService } from "../../common/services/prisma.service";
import { StorageService } from "../../common/storage/storage.service";
import type { MulterFile } from "../../common/types/index.types";
import {
  assertDefined,
  throwError,
} from "../../common/utils/helpers.utils";
import {
  isS3PictureKey,
  resolveUserPicture,
} from "../../common/utils/picture.utils";
import type { UpdateProfileDto } from "./dto/users.dto";

@Injectable()
export class UsersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
  ) {}

  async getProfile(userId: string) {
    try {
      const user = await this.prisma.client.user.findUnique({
        where: { id: userId },
        select: userProfileSelect,
      });
      assertDefined(user, "User not found", HttpStatus.NOT_FOUND);

      return {
        success: true as const,
        message: "Profile retrieved",
        data: { user: this.toProfileRecord(user) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async getUserById(userId: string) {
    try {
      const user = await this.prisma.client.user.findUnique({
        where: { id: userId },
        select: userPublicSelect,
      });
      assertDefined(user, "User not found", HttpStatus.NOT_FOUND);

      return {
        success: true as const,
        message: "User retrieved",
        data: { user: this.toPublicRecord(user) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    try {
      if (dto.name === undefined && dto.bio === undefined) {
        throwError("No profile fields to update", HttpStatus.BAD_REQUEST);
      }

      const user = await this.prisma.client.user.update({
        where: { id: userId },
        data: {
          ...(dto.name !== undefined ? { name: dto.name } : {}),
          ...(dto.bio !== undefined ? { bio: dto.bio } : {}),
        },
        select: userProfileSelect,
      });

      return {
        success: true as const,
        message: "Profile updated",
        data: { user: this.toProfileRecord(user) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async updateProfilePicture(userId: string, file: MulterFile | undefined) {
    try {
      assertDefined(
        file,
        "Profile picture file is required",
        HttpStatus.BAD_REQUEST,
      );

      const existing = await this.prisma.client.user.findUnique({
        where: { id: userId },
        select: { picture: true },
      });
      assertDefined(existing, "User not found", HttpStatus.NOT_FOUND);

      const { filename } = await this.storageService.uploadProfilePicture(file);

      const user = await this.prisma.client.user.update({
        where: { id: userId },
        data: { picture: filename },
        select: userProfileSelect,
      });

      await this.removeStoredPictureIfNeeded(existing.picture);

      return {
        success: true as const,
        message: "Profile picture updated",
        data: { user: this.toProfileRecord(user) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async deleteProfilePicture(userId: string) {
    try {
      const existing = await this.prisma.client.user.findUnique({
        where: { id: userId },
        select: { picture: true },
      });
      assertDefined(existing, "User not found", HttpStatus.NOT_FOUND);

      if (!existing.picture) {
        throwError("No profile picture to remove", HttpStatus.BAD_REQUEST);
      }

      const user = await this.prisma.client.user.update({
        where: { id: userId },
        data: { picture: null },
        select: userProfileSelect,
      });

      await this.removeStoredPictureIfNeeded(existing.picture);

      return {
        success: true as const,
        message: "Profile picture removed",
        data: { user: this.toProfileRecord(user) },
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  private async removeStoredPictureIfNeeded(picture: string | null) {
    if (!picture || !isS3PictureKey(picture)) return;
    try {
      await this.storageService.removeFile(picture);
    } catch {
      // Best-effort cleanup.
    }
  }

  private toProfileRecord(user: UserProfileDbRecord): UserProfileRecord {
    return {
      ...user,
      picture: resolveUserPicture(user.picture, (key) =>
        this.storageService.getImageUrl(key),
      ),
    };
  }

  private toPublicRecord(user: UserPublicDbRecord): UserPublicRecord {
    return {
      ...user,
      picture: resolveUserPicture(user.picture, (key) =>
        this.storageService.getImageUrl(key),
      ),
    };
  }

  private rethrow(error: unknown, fallbackStatus: HttpStatus): void {
    if (error instanceof HttpException) throw error;
    const message =
      error instanceof Error ? error.message : "Unexpected error";
    throwError(message, fallbackStatus);
  }
}