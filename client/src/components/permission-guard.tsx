"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Lock } from "lucide-react";

import { Button } from "@/components/ui/button";
import { usePermissions } from "@/hooks/use-permissions";
import { sidebarItems } from "@/navigation/sidebar/sidebar-items";

/**
 * Menganalisis pathname dan mengembalikan permission yang dibutuhkan berdasarkan definisi di sidebarItems.
 */
function getRequiredPermission(pathname: string): string | string[] | undefined {
  let matchedPermission: string | string[] | undefined;
  let longestMatchLength = 0;

  for (const group of sidebarItems) {
    for (const item of group.items) {
      if ("subItems" in item && Array.isArray(item.subItems) && item.subItems.length > 0) {
        for (const sub of item.subItems) {
          if (pathname === sub.url || pathname.startsWith(`${sub.url}/`)) {
            if (sub.url.length > longestMatchLength) {
              longestMatchLength = sub.url.length;
              matchedPermission = sub.permission;
            }
          }
        }
      } else if ("url" in item && typeof item.url === "string" && item.url) {
        if (item.url === "/dashboard") {
          if (pathname === "/dashboard" || pathname === "/dashboard/default") {
            return item.permission;
          }
        } else if (pathname === item.url || pathname.startsWith(`${item.url}/`)) {
          if (item.url.length > longestMatchLength) {
            longestMatchLength = item.url.length;
            matchedPermission = item.permission;
          }
        }
      }
    }
  }

  return matchedPermission;
}

export function DashboardPermissionGuard({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { hasPermission } = usePermissions();

  const requiredPermission = getRequiredPermission(pathname);
  const isAllowed = hasPermission(requiredPermission);

  if (!isAllowed) {
    const permString = Array.isArray(requiredPermission)
      ? requiredPermission.join(", ")
      : requiredPermission;

    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center p-4 text-center">
        <div className="mx-auto flex max-w-md flex-col items-center gap-4 rounded-xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <Lock className="size-7" />
          </div>
          <div className="space-y-2">
            <h2 className="font-bold text-xl tracking-tight sm:text-2xl">Akses Ditolak (403 Unauthorized)</h2>
            <p className="text-muted-foreground text-sm">
              Peran/Role Anda tidak memiliki izin hak akses{" "}
              <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-destructive text-xs font-semibold">
                {permString}
              </code>{" "}
              yang diperlukan untuk mengakses halaman ini.
            </p>
          </div>
          <Button asChild variant="default" className="mt-2 w-full sm:w-auto">
            <Link href="/dashboard/default">Kembali ke Dashboard Utama</Link>
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
