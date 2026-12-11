import { useAuthStore } from "@/stores/auth.store";

export function usePermissions() {
  const user = useAuthStore((s) => s.user);

  /**
   * Cek apakah user memiliki permission yang dibutuhkan dari backend NestJS.
   * - Super Admin / Admin otomatis memiliki semua akses.
   * - Jika permission kosong / undefined, dianggap dapat diakses oleh semua user yang sudah login.
   * - Mendukung string tunggal (misal 'product.view') atau array permission (OR/AND).
   */
  const hasPermission = (permission?: string | string[]): boolean => {
    if (!permission) return true;
    if (!user) return false;

    // Check if user is Admin or Super Admin
    const isAdmin = user.roles?.some(
      (r: any) =>
        r.code === "SUPER_ADMIN" ||
        r.code === "ADMIN" ||
        r.code === "super_admin" ||
        r.code === "admin" ||
        r.name === "Super Admin" ||
        r.name === "Admin",
    );
    if (isAdmin) return true;

    // Kumpulkan seluruh kode permission dari user.permissions dan user.roles[].permissions
    const activePermissions = new Set<string>();

    if (Array.isArray(user.permissions)) {
      for (const p of user.permissions) {
        if (typeof p === "string") activePermissions.add(p);
      }
    }

    if (Array.isArray(user.roles)) {
      for (const role of user.roles as any[]) {
        if (Array.isArray(role.permissions)) {
          for (const perm of role.permissions) {
            if (typeof perm === "string") {
              activePermissions.add(perm);
            } else if (perm && typeof perm.code === "string") {
              activePermissions.add(perm.code);
            }
          }
        }
      }
    }

    if (activePermissions.has("*")) return true;

    if (Array.isArray(permission)) {
      return permission.some((p) => activePermissions.has(p));
    }

    return activePermissions.has(permission);
  };

  const allActivePermissions = Array.from(
    (() => {
      const set = new Set<string>();
      if (!user) return set;
      if (Array.isArray(user.permissions)) {
        for (const p of user.permissions) {
          if (typeof p === "string") set.add(p);
        }
      }
      if (Array.isArray(user.roles)) {
        for (const role of user.roles as any[]) {
          if (Array.isArray(role.permissions)) {
            for (const perm of role.permissions) {
              if (typeof perm === "string") set.add(perm);
              else if (perm && typeof perm.code === "string") set.add(perm.code);
            }
          }
        }
      }
      return set;
    })(),
  );

  return {
    hasPermission,
    userPermissions: allActivePermissions,
    userRoles: user?.roles || [],
  };
}
