"use client";

import { Info, Plus, ShieldCheck } from "lucide-react";

import { Button } from "@/components/ui/button";

interface RoleHeaderProps {
  canCreate?: boolean;
  onCreate?: () => void;
}

export function RoleHeader({ canCreate, onCreate }: RoleHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Title & Top Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-2xl text-foreground tracking-tight flex items-center gap-2">
            <ShieldCheck className="size-6 text-primary" />
            Manajemen Role & Hak Akses Staf
          </h1>
          <p className="text-muted-foreground text-sm">
            Atur peran pengguna (Roles) dan hak akses (Permissions) granular untuk seluruh modul konveksi.
          </p>
        </div>
        {canCreate && onCreate && (
          <Button
            onClick={onCreate}
            className="gap-2 self-start sm:self-auto rounded-xl shadow-xs"
          >
            <Plus className="size-4" />
            Tambah Role Baru
          </Button>
        )}
      </div>

      {/* Info Callout Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-linear-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-background text-primary shadow-2xs">
            <Info className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">
              Panduan Peran & Matriks Otorisasi (RBAC)
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Role menentukan menu dan tombol apa saja yang dapat diakses pengguna di sistem konveksi. Peran bawaan sistem (SUPER_ADMIN, ADMIN) tidak dapat dihapus.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
