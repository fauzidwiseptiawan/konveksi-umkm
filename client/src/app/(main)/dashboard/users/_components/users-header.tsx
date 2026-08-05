"use client";

import { Users, Plus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { usePermissions } from "@/hooks/use-permissions";

interface UsersHeaderProps {
  onAddUser: () => void;
}

export function UsersHeader({ onAddUser }: UsersHeaderProps) {
  const { hasPermission } = usePermissions();
  const canManage = hasPermission("user.manage");

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Users className="size-5" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">
            Manajemen Pengguna
          </h1>
        </div>
        <p className="mt-1 text-xs text-muted-foreground">
          Kelola akun pengguna, penetapan peran/role operasional, serta hak akses ke seluruh modul sistem konveksi.
        </p>
      </div>

      {canManage && (
        <Button onClick={onAddUser} className="gap-2 font-medium">
          <Plus className="size-4" />
          Tambah Pengguna Baru
        </Button>
      )}
    </div>
  );
}
