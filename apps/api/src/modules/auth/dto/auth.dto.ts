import { UserRole } from "@ds-word/db";
import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  IsEmail,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
} from "class-validator";

export class RegisterDto {
  @ApiProperty({ example: "Alex Morgan" })
  @IsNotEmpty({ message: "Name is required" })
  @IsString()
  name!: string;

  @ApiProperty({ example: "alex@example.com" })
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Invalid email" })
  email!: string;

  @ApiProperty({ example: "secret123", minLength: 6 })
  @IsNotEmpty({ message: "Password is required" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  password!: string;

  @ApiPropertyOptional({ enum: UserRole, default: UserRole.USER })
  @IsOptional()
  @IsEnum(UserRole, { message: "Invalid user role" })
  role?: UserRole;
}

export class LoginDto {
  @ApiProperty({ example: "alex@example.com" })
  @IsEmail({}, { message: "Invalid email" })
  @IsNotEmpty({ message: "Email is required" })
  email!: string;

  @ApiProperty({ example: "secret123" })
  @IsNotEmpty({ message: "Password is required" })
  password!: string;
}

/** Phase 2 — routes not wired yet. */
export class ForgotPasswordDto {
  @IsNotEmpty({ message: "Email is required" })
  @IsEmail({}, { message: "Invalid email address" })
  email!: string;
}

/** Phase 2 — routes not wired yet. */
export class ResetPasswordDto {
  @IsNotEmpty({ message: "Verification Token is required" })
  token!: string;

  @IsNotEmpty({ message: "Password is required" })
  @MinLength(6, { message: "Password must be at least 6 characters" })
  password!: string;
}

/** Phase 2 — routes not wired yet. */
export class VerifyEmailDto {
  @IsNotEmpty({ message: "Verification Token is required" })
  token!: string;
}
