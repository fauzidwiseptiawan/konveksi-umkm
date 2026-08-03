"use client";

import type { ReactNode } from "react";

import { AuthGuard } from "@/components/auth-guard";

export function DashboardAuthWrapper({ children }: { children: ReactNode }) {
  return <AuthGuard>{children}</AuthGuard>;
}
