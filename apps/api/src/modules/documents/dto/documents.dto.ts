import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { DocumentStatus } from "@ds-word/db";
import { Type } from "class-transformer";
import {
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from "class-validator";

export class CreateDocumentDto {
  @ApiProperty({ example: "Meeting notes" })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;

  @ApiPropertyOptional({ example: "clxxxxxxxxxxxxxxxx" })
  @IsOptional()
  @IsString()
  folderId?: string;
}

export class UpdateDocumentNameDto {
  @ApiProperty({ example: "Q4 planning" })
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name!: string;
}

export class UpdateDocumentContentDto {
  @ApiProperty({ example: { type: "doc", content: [] } })
  @IsObject()
  @IsNotEmpty()
  content!: Record<string, unknown>;
}

export class ListDocumentsQueryDto {
  @ApiPropertyOptional({ enum: DocumentStatus })
  @IsOptional()
  @IsEnum(DocumentStatus)
  status?: DocumentStatus;

  @ApiPropertyOptional({ example: "root" })
  @IsOptional()
  @IsString()
  folderId?: string;

  @ApiPropertyOptional({ example: 1, default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ example: 20, default: 20, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit?: number;
}

export class MoveDocumentFolderDto {
  @ApiPropertyOptional({ example: "clxxxxxxxxxxxxxxxx", nullable: true })
  @IsOptional()
  @IsString()
  folderId?: string | null;
}

export class DuplicateDocumentDto {
  @ApiPropertyOptional({ example: "Meeting notes (copy)" })
  @IsOptional()
  @IsString()
  @MinLength(1)
  @MaxLength(200)
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  folderId?: string;
}

export class TransferDocumentOwnershipDto {
  @ApiProperty({ example: "clxxxxxxxxxxxxxxxx" })
  @IsString()
  newOwnerUserId!: string;
}
