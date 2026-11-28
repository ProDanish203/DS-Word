import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { DocumentRole } from "@ds-word/db";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsEmail,
  IsEnum,
  IsOptional,
  IsString,
  ValidateIf,
} from "class-validator";

export class AddCollaboratorDto {
  @ApiProperty({ enum: DocumentRole, example: DocumentRole.EDITOR })
  @IsEnum(DocumentRole)
  role!: DocumentRole;

  @ApiPropertyOptional({ example: "clxxxxxxxxxxxxxxxx" })
  @ValidateIf((dto: AddCollaboratorDto) => !dto.inviteeEmail)
  @IsString()
  userId?: string;

  @ApiPropertyOptional({ example: "collaborator@example.com" })
  @ValidateIf((dto: AddCollaboratorDto) => !dto.userId)
  @IsEmail()
  inviteeEmail?: string;
}

export class UpdateCollaboratorRoleDto {
  @ApiProperty({ enum: DocumentRole, example: DocumentRole.VIEWER })
  @IsEnum(DocumentRole)
  role!: DocumentRole;
}

export class ListCollaboratorsQueryDto {
  @ApiPropertyOptional({
    description: "Include pending email invites (document admins only)",
    default: false,
  })
  @IsOptional()
  @Transform(({ value }) => value === true || value === "true")
  @IsBoolean()
  includePendingInvites?: boolean;
}

export class ExtendInviteDto {
  @ApiProperty({
    description: "New expiration (ISO 8601)",
    example: "2026-12-31T23:59:59.000Z",
  })
  @IsDateString()
  expiresAt!: string;
}
