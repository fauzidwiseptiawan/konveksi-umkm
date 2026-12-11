import { ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { AuthGuard } from "@nestjs/passport";
import { IS_PUBLIC_KEY } from "../../../common/decorators/public.decorator";

@Injectable()
export class JwtAuthGuard extends AuthGuard("jwt") {
  constructor(private reflector: Reflector) {
    super();
  }

  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const path: string = request.path || request.url || "";

    // Skip global Staff JwtAuthGuard KHUSUS untuk rute pelanggan (/me dan /auth/customer)
    if (
      path.startsWith("/api/v1/me") ||
      path.startsWith("/me") ||
      path.startsWith("/api/v1/auth/customer") ||
      path.startsWith("/auth/customer")
    ) {
      return true;
    }

    return super.canActivate(context);
  }
}
