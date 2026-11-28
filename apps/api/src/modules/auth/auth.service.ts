import { HttpException, HttpStatus, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";
import { AuthProvider, UserRole } from "@ds-word/db";
import type { CookieOptions, Request, Response } from "express";
import { userSafeSelect } from "../../common/queries/user.query";
import { PrismaService } from "../../common/services/prisma.service";
import type { GoogleUser, JwtPayload, RequestUser } from "../../common/types/index.types";
import {
  assertDefined,
  throwError,
} from "../../common/utils/helpers.utils";
import { hashPassword, verifyPassword } from "../../common/utils/hash";
import type { LoginDto, RegisterDto } from "./dto/auth.dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(
    { email, name, password, role }: RegisterDto,
    res: Response,
  ) {
    try {
      const userExists = await this.prisma.client.user.findUnique({
        where: { email },
      });

      if (userExists) {
        throwError("Email already in use", HttpStatus.CONFLICT);
      }

      const { hash, salt } = hashPassword(password);

      const user = await this.prisma.client.user.create({
        data: {
          email,
          name,
          password: hash,
          salt,
          provider: AuthProvider.EMAIL,
          role: role ?? UserRole.USER,
        },
        select: userSafeSelect,
      });

      const token = await this.setJwtTokenToCookies(res, {
        email: user.email,
        id: user.id,
        role: user.role,
      });

      return {
        message: "User registered successfully",
        data: { user },
        token,
        success: true,
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async login(res: Response, { email, password }: LoginDto) {
    try {
      const userExists = await this.prisma.client.user.findUnique({
        where: { email },
      });

      assertDefined(userExists, "Invalid Credentials", HttpStatus.NOT_FOUND);
      if (userExists.provider !== AuthProvider.EMAIL) {
        throwError("Invalid Credentials", HttpStatus.NOT_FOUND);
      }
      assertDefined(userExists.password, "Invalid Credentials", HttpStatus.NOT_FOUND);
      assertDefined(userExists.salt, "Invalid Credentials", HttpStatus.NOT_FOUND);

      const isValidPassword = verifyPassword({
        password,
        salt: userExists.salt,
        hash: userExists.password,
      });

      if (!isValidPassword) {
        throwError("Invalid Credentials", HttpStatus.NOT_FOUND);
      }

      const user = await this.prisma.client.user.findUnique({
        where: { id: userExists.id },
        select: userSafeSelect,
      });
      assertDefined(user, "Invalid Credentials", HttpStatus.NOT_FOUND);

      const token = await this.setJwtTokenToCookies(res, {
        email: user.email,
        id: user.id,
        role: user.role,
      });

      return {
        message: "User logged in successfully",
        data: { user },
        token,
        success: true,
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async logout(request: Request, response: Response) {
    try {
      if (!request.user) {
        throwError("User not found", HttpStatus.NOT_FOUND);
      }

      response.clearCookie("token", this.cookieOptions());

      return {
        message: "User logged out successfully",
        success: true,
        data: {},
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async signInWithGoogle(user: GoogleUser, res: Response) {
    try {
      if (!user) throwError("Unauthenticated", HttpStatus.UNAUTHORIZED);

      const existingUser = await this.findUserByEmail(user.email);
      if (!existingUser) {
        return this.registerGoogleUser(res, user);
      }

      const payload: JwtPayload = {
        email: existingUser.email,
        id: existingUser.id,
        role: existingUser.role,
      };

      const token = await this.setJwtTokenToCookies(res, payload);

      const safeUser = await this.prisma.client.user.findUnique({
        where: { id: existingUser.id },
        select: userSafeSelect,
      });

      return {
        message: "User logged in successfully",
        success: true,
        data: { user: safeUser },
        token,
      };
    } catch (error) {
      this.rethrow(error, HttpStatus.BAD_REQUEST);
    }
  }

  async findUserByEmail(email: string) {
    return this.prisma.client.user.findFirst({ where: { email } });
  }

  me(user: RequestUser) {
    return {
      message: "OK",
      success: true,
      data: { user },
    };
  }

  private async registerGoogleUser(res: Response, user: GoogleUser) {
    const fullName =
      !user.firstName && !user.lastName
        ? user.email
        : `${user.lastName || ""} ${user.firstName || ""}`.trim();

    const newUser = await this.prisma.client.user.create({
      data: {
        email: user.email,
        name: fullName,
        provider: AuthProvider.GOOGLE,
        googleId: user.googleId,
      },
      select: userSafeSelect,
    });

    const payload: JwtPayload = {
      email: newUser.email,
      id: newUser.id,
      role: newUser.role,
    };

    const token = await this.setJwtTokenToCookies(res, payload);

    return {
      message: "User registered and logged in successfully",
      success: true,
      data: { user: newUser },
      token,
    };
  }

  async setJwtTokenToCookies(res: Response, payload: JwtPayload) {
    const token = await this.jwtService.signAsync(payload);
    res.cookie("token", token, this.cookieOptions());
    return token;
  }

  private cookieOptions(): CookieOptions {
    const maxAge = Number(
      this.configService.get<string>("JWT_COOKIE_MAX_AGE_MS") ?? 604_800_000,
    );
    const isProd =
      this.configService.get<string>("NODE_ENV") === "production";

    return {
      maxAge,
      sameSite: isProd ? "none" : "lax",
      httpOnly: true,
      secure: isProd,
      path: "/",
    };
  }

  private rethrow(error: unknown, fallbackStatus: HttpStatus): void {
    if (error instanceof HttpException) throw error;
    const message =
      error instanceof Error ? error.message : "Unexpected error";
    throwError(message, fallbackStatus);
  }
}