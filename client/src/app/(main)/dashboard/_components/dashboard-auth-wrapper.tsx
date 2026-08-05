"use client";

import type { ReactNode } from "react";

import { AuthGuard } from "@/components/auth-guard";
import { DashboardPermissionGuard } from "@/components/permission-guard";

export function DashboardAuthWrapper({ children }: { children: ReactNode }) {
  return (
    <AuthGuard>
      <DashboardPermissionGuard>{children}</DashboardPermissionGuard>
    </AuthGuard>
  );
}
