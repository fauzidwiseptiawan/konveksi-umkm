"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Shield, ShieldCheck, Users } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/data-table";
import type { Role } from "@/types/entities/role.types";

import { RoleActions } from "./role-actions";

interface UseRoleColumnsOptions {
  sort?: string;
  order?: "asc" | "desc";
  onSortOrder?: (sortKey: string, order?: "asc" | "desc" | "reset") => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  onEdit?: (role: Role) => void;
  onDelete?: (role: Role) => void;
}

export function useRoleColumns({
  sort,
  order,
  onSortOrder,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: UseRoleColumnsOptions): ColumnDef<Role>[] {
  return useMemo<ColumnDef<Role>[]>(
    () => [
      {
        accessorKey: "code",
        header: () => (
          <DataTableColumnHeader
            title="Kode Role"
            sortKey="code"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => (
          <code className="rounded-md bg-muted/60 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground border border-border/20">
            {row.original.code}
          </code>
        ),
      },
      {
        accessorKey: "name",
        header: () => (
          <DataTableColumnHeader
            title="Nama Role & Deskripsi"
            sortKey="name"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => {
          const role = row.original;
          const isSystem = ["SUPER_ADMIN", "ADMIN"].includes(
            role.code.toUpperCase(),
          );

          return (
            <div className="flex items-center gap-3 py-1">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Shield className="size-4" />
              </div>
              <div className="flex flex-col">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-sm text-foreground">
                    {role.name}
                  </span>
                  {isSystem && (
                    <Badge
                      variant="secondary"
                      className="px-1.5 py-0 text-[10px] font-medium rounded-full bg-primary/15 text-primary"
                    >
                      Sistem
                    </Badge>
                  )}
                </div>
                {role.description && (
                  <span className="line-clamp-1 text-muted-foreground text-xs">
                    {role.description}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "usersCount",
        header: "Jumlah Pengguna",
        cell: ({ row }) => {
          const count = row.original._count?.users ?? 0;
          return (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Users className="size-3.5 text-primary" />
              <span className="font-semibold text-foreground">{count}</span> Staf
            </div>
          );
        },
      },
      {
        accessorKey: "permissionsCount",
        header: "Total Hak Akses",
        cell: ({ row }) => {
          const permCount = row.original.permissions?.length ?? 0;
          return (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-3.5 text-emerald-500" />
              <span className="font-semibold text-foreground">{permCount}</span> Izin
            </div>
          );
        },
      },
      {
        accessorKey: "modules",
        header: "Modul Terhubung",
        cell: ({ row }) => {
          const modulesSet = new Set(
            row.original.permissions?.map((p) => p.module),
          );
          const moduleList = Array.from(modulesSet).slice(0, 3);
          const remaining = Math.max(0, modulesSet.size - 3);

          if (moduleList.length === 0) {
            return (
              <span className="text-muted-foreground text-xs italic">
                Belum ada izin
              </span>
            );
          }

          return (
            <div className="flex flex-wrap items-center gap-1">
              {moduleList.map((m) => (
                <Badge
                  key={m}
                  variant="outline"
                  className="text-[10px] font-normal rounded-md uppercase"
                >
                  {m}
                </Badge>
              ))}
              {remaining > 0 && (
                <span className="text-[10px] text-muted-foreground font-medium">
                  +{remaining}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <RoleActions
            role={row.original}
            canUpdate={canUpdate}
            canDelete={canDelete}
            onEdit={onEdit}
            onDelete={onDelete}
          />
        ),
      },
    ],
    [sort, order, onSortOrder, canUpdate, canDelete, onEdit, onDelete],
  );
}
