import {
  Injectable,
  InternalServerErrorException,
  Logger,
} from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Strategy, type VerifyCallback } from "passport-google-oauth20";
import type { GoogleUser } from "../../../common/types/index.types";

@Injectable()
export class GoogleOAuthStrategy extends PassportStrategy(Strategy, "google") {
  private readonly logger = new Logger(GoogleOAuthStrategy.name);

  constructor(configService: ConfigService) {
    super({
      clientID: configService.getOrThrow<string>("GOOGLE_CLIENT_ID"),
      clientSecret: configService.getOrThrow<string>("GOOGLE_CLIENT_SECRET"),
      callbackURL: configService.getOrThrow<string>("GOOGLE_REDIRECT_URL"),
      scope: ["email", "profile"],
    });
  }

  async validate(
    accessToken: string,
    refreshToken: string,
    profile: {
      id: string;
      name?: { givenName?: string; familyName?: string };
      emails?: { value: string }[];
      photos?: { value: string }[];
    },
    done: VerifyCallback,
  ): Promise<void> {
    try {
      const email = profile.emails?.[0]?.value;
      if (!email) {
        done(new InternalServerErrorException("Google account has no email"));
        return;
      }

      const user: GoogleUser = {
        email,
        firstName: profile.name?.givenName ?? "",
        lastName: profile.name?.familyName ?? "",
        picture: profile.photos?.[0]?.value ?? "",
        googleId: profile.id,
        accessToken,
        refreshToken,
      };
      done(null, user);
    } catch (error) {
      this.logger.error(error);
      done(new InternalServerErrorException(), false);
    }
  }
}
