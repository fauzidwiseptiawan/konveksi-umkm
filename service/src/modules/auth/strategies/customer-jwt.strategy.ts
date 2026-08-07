import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { Request } from "express";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../../../database/prisma.service";

export interface CustomerJwtPayload {
  sub: string;
  email?: string;
  aud?: string;
}

@Injectable()
export class CustomerJwtStrategy extends PassportStrategy(
  Strategy,
  "customer-jwt",
) {
  constructor(
    configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        ExtractJwt.fromAuthHeaderAsBearerToken(),
        (req: Request) => {
          return (
            req?.cookies?.customer_access_token ||
            req?.cookies?.access_token ||
            null
          );
        },
      ]),
      secretOrKey:
        configService.get<string>("JWT_ACCESS_SECRET") || "super-secret",
      ignoreExpiration: false,
    });
  }

  async validate(payload: CustomerJwtPayload) {
    if (!payload || !payload.sub) {
      throw new UnauthorizedException("Invalid token payload");
    }

    if (payload.aud && payload.aud !== "customer") {
      throw new UnauthorizedException(
        "Staff token not allowed on customer endpoints",
      );
    }

    const customer = await this.prisma.customer.findUnique({
      where: { id: payload.sub },
    });

    if (!customer || !customer.isActive || customer.deletedAt) {
      throw new UnauthorizedException("Customer account not active or found");
    }

    return {
      ...customer,
      customerId: customer.id,
    };
  }
}
