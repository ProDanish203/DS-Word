import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsString, MaxLength, MinLength } from "class-validator";

export class UpdateProfileDto {
  @ApiPropertyOptional({ example: "Alex Morgan" })
  @IsOptional()
  @IsString()
  @MinLength(1, { message: "Name cannot be empty" })
  @MaxLength(120)
  name?: string;

  @ApiPropertyOptional({ example: "Document enthusiast." })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  bio?: string | null;
}
