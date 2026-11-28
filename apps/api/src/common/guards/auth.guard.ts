import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { JwtService } from "@nestjs/jwt";
import type { Request } from "express";
import type { UserRole } from "@ds-word/db";
import { ROLES_KEY } from "../decorators/roles.decorator";
import { userAuthSelect } from "../queries/user.query";
import { PrismaService } from "../services/prisma.service";
import type { JwtPayload } from "../types/index.types";

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly prisma: PrismaService,
    private readonly reflector: Reflector,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractToken(request);

    if (!token) throw new UnauthorizedException("Unauthorized Access");

    try {
      const payload = await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.getOrThrow<string>("JWT_SECRET"),
      });

      const user = await this.prisma.client.user.findUnique({
        where: { id: payload.id },
        select: userAuthSelect,
      });
      if (!user) throw new UnauthorizedException("Unauthorized Access");

      const roles = this.reflector.get<UserRole[]>(
        ROLES_KEY,
        context.getHandler(),
      );
      if (roles?.length && !roles.includes(user.role)) {
        throw new ForbiddenException("Forbidden Access");
      }

      request.user = user;
      return true;
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof ForbiddenException
      ) {
        throw error;
      }
      throw new UnauthorizedException("Authentication Error");
    }
  }

  private extractToken(request: Request): string | null {
    const cookieToken = request.cookies?.token as string | undefined;
    if (cookieToken) return cookieToken;

    const authorization = request.headers.authorization;
    if (authorization?.startsWith("Bearer ")) {
      return authorization.slice("Bearer ".length);
    }
    return null;
  }
}
