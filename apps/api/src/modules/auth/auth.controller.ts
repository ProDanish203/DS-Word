import {
  Body,
  Controller,
  Get,
  Post,
  Req,
  Res,
  UseGuards,
} from "@nestjs/common";
import { ApiOperation, ApiTags } from "@nestjs/swagger";
import { ConfigService } from "@nestjs/config";
import { UserRole } from "@ds-word/db";
import type { Request, Response } from "express";
import { User } from "../../common/decorators/user.decorator";
import { Roles } from "../../common/decorators/roles.decorator";
import { AuthGuard } from "../../common/guards/auth.guard";
import { GoogleOAuthGuard } from "../../common/guards/google-auth.guard";
import type { GoogleUser, RequestUser } from "../../common/types/index.types";
import { AuthService } from "./auth.service";
import { LoginDto, RegisterDto } from "./dto/auth.dto";

@ApiTags("auth")
@Controller("auth")
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post("register")
  @ApiOperation({ summary: "Register with email and password" })
  register(
    @Body() registerDto: RegisterDto,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.register(registerDto, response);
  }

  @Post("login")
  @ApiOperation({ summary: "Login with email and password" })
  login(
    @Res({ passthrough: true }) response: Response,
    @Body() loginDto: LoginDto,
  ) {
    return this.authService.login(response, loginDto);
  }

  @Post("logout")
  @UseGuards(AuthGuard)
  @Roles(...Object.values(UserRole))
  @ApiOperation({ summary: "Clear auth cookie" })
  logout(
    @Req() request: Request,
    @Res({ passthrough: true }) response: Response,
  ) {
    return this.authService.logout(request, response);
  }

  @Get("me")
  @UseGuards(AuthGuard)
  @Roles(...Object.values(UserRole))
  @ApiOperation({ summary: "Current user from cookie or Bearer token" })
  me(@User() user: RequestUser) {
    return this.authService.me(user);
  }

  @Get("google")
  @UseGuards(GoogleOAuthGuard)
  @ApiOperation({ summary: "Redirect to Google OAuth" })
  googleAuth() {
    return undefined;
  }

  @Get("google-auth-redirect")
  @UseGuards(GoogleOAuthGuard)
  @ApiOperation({ summary: "Google OAuth callback" })
  async googleAuthRedirect(@Req() req: Request, @Res() res: Response) {
    const googleUser = req.user as unknown as GoogleUser;
    await this.authService.signInWithGoogle(googleUser, res);
    const clientUrl = this.configService.getOrThrow<string>(
      "GOOGLE_REDIRECT_URL_CLIENT",
    );
    return res.redirect(clientUrl);
  }
}