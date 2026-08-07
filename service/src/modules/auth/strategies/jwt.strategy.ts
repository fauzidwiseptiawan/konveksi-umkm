import { Injectable, UnauthorizedException } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { ConfigService } from "@nestjs/config";
import { Request } from "express";
import { UsersRepository } from "../../users/users.repository";

export interface JwtPayload {
  sub: string;
  email: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, "jwt") {
  constructor(
    configService: ConfigService,
    private readonly usersRepository: UsersRepository,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req: Request) => {
          return req?.cookies?.access_token || null;
        },
      ]),
      secretOrKey: configService.get<string>("JWT_ACCESS_SECRET"),
      ignoreExpiration: false,
    });
  }

  async validate(payload: JwtPayload & { aud?: string }) {
    if (!payload || !payload.sub) {
      throw new UnauthorizedException("Invalid token payload");
    }

    if (payload.aud && payload.aud === "customer") {
      throw new UnauthorizedException("Customer token not allowed on staff endpoints");
    }

    const user = await this.usersRepository.findUserWithRolesAndPermissions(
      String(payload.sub),
    );

    if (!user || !user.isActive) {
      throw new UnauthorizedException("User is not active or found");
    }

    return {
      ...user,
      userId: user.id,
    };
  }
}
