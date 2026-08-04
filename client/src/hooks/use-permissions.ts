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
      (r) => r.code === "SUPER_ADMIN" || r.code === "ADMIN" || r.name === "Super Admin" || r.name === "Admin",
    );
    if (isAdmin) return true;

    const userPermissions = user.permissions || [];
    if (userPermissions.includes("*")) return true;

    if (Array.isArray(permission)) {
      return permission.some((p) => userPermissions.includes(p));
    }

    return userPermissions.includes(permission);
  };

  return {
    hasPermission,
    userPermissions: user?.permissions || [],
    userRoles: user?.roles || [],
  };
}
