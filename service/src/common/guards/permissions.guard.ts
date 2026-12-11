import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { PERMISSIONS_KEY } from "../decorators/permissions.decorator";

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(
      PERMISSIONS_KEY,
      [context.getHandler(), context.getClass()],
    );

    // Jika tidak ada @Permissions() decorator, allow access (hanya butuh auth)
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user) {
      throw new ForbiddenException("Akses ditolak: user tidak ditemukan");
    }

    // Check if user is Super Admin or Admin
    if (user.roles && Array.isArray(user.roles)) {
      const isAdmin = user.roles.some(
        (r: any) =>
          r.code === "SUPER_ADMIN" ||
          r.code === "ADMIN" ||
          r.code === "super_admin" ||
          r.code === "admin" ||
          r.name === "Super Admin" ||
          r.name === "Admin",
      );
      if (isAdmin) return true;
    }

    // Kumpulkan semua permission dari user.permissions dan user.roles[].permissions
    const userPermissions = new Set<string>();

    if (Array.isArray(user.permissions)) {
      for (const p of user.permissions) {
        if (typeof p === "string") userPermissions.add(p);
      }
    }

    if (user.roles && Array.isArray(user.roles)) {
      for (const role of user.roles) {
        if (role.permissions && Array.isArray(role.permissions)) {
          for (const perm of role.permissions) {
            if (typeof perm === "string") {
              userPermissions.add(perm);
            } else if (perm && typeof perm.code === "string") {
              userPermissions.add(perm.code);
            }
          }
        }
      }
    }

    if (userPermissions.has("*")) return true;

    // Cek apakah user memiliki SALAH SATU permission yang dibutuhkan (OR matching)
    const hasPermission = requiredPermissions.some((perm) =>
      userPermissions.has(perm),
    );

    if (!hasPermission) {
      throw new ForbiddenException(
        `Akses ditolak: butuh permission [${requiredPermissions.join(", ")}]`,
      );
    }

    return true;
  }
}
