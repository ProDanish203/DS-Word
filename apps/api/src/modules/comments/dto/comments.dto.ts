import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsBoolean,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";

export class CreateCommentDto {
  @ApiProperty({ example: "Please clarify the budget line item." })
  @IsString()
  @MinLength(1)
  @MaxLength(10_000)
  body!: string;

  @ApiPropertyOptional({ example: "clxxxxxxxxxxxxxxxx" })
  @IsOptional()
  @IsString()
  parentId?: string;
}

export class ResolveCommentDto {
  @ApiProperty({ example: true })
  @IsBoolean()
  resolved!: boolean;
}
