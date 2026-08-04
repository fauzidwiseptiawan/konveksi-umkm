"use client";

import type { ReactNode } from "react";

import { GuestGuard } from "@/components/guest-guard";

export function AuthGuestWrapper({ children }: { children: ReactNode }) {
  return <GuestGuard>{children}</GuestGuard>;
}
