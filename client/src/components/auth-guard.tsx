"use client";

import type { ReactNode } from "react";

import { Loader2 } from "lucide-react";

import { useSilentRefresh } from "@/hooks/queries/use-auth-queries";
import { useAuthStore } from "@/stores/auth.store";

export function AuthGuard({ children }: { children: ReactNode }) {
  const { isLoading } = useAuthStore();
  useSilentRefresh(); // Jalankan silent refresh saat mount

  if (isLoading) {
    return (
      <div className="flex h-dvh w-full items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="size-8 animate-spin text-primary" />
          <p className="text-muted-foreground text-sm">Memuat sesi...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
