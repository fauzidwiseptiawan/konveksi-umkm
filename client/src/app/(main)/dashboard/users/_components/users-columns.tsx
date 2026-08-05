"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { DataTableColumnHeader } from "@/components/ui/data-table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/lib/utils";
import type { UserItem } from "@/types/user.types";
import { UsersActions } from "./users-actions";
import { Mail, Phone, ShieldCheck } from "lucide-react";

interface UsersColumnsOptions {
  sort?: string;
  order?: "asc" | "desc";
  onSortOrder: (columnKey: string) => void;
  onEdit: (user: UserItem) => void;
}

export function getUsersColumns({
  sort,
  order,
  onSortOrder,
  onEdit,
}: UsersColumnsOptions): ColumnDef<UserItem>[] {
  return [
    {
      accessorKey: "name",
      header: () => (
        <DataTableColumnHeader
          title="Nama Pengguna"
          sortKey="name"
          currentSort={sort}
          currentOrder={order}
          onSortOrder={onSortOrder}
        />
      ),
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex items-center gap-3">
            <Avatar className="h-9 w-9 rounded-full border border-border">
              <AvatarImage src={user.avatarUrl || undefined} alt={user.name} />
              <AvatarFallback className="text-xs font-semibold">
                {getInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex flex-col">
              <span className="font-semibold text-foreground">{user.name}</span>
              <span className="text-xs text-muted-foreground">{user.email}</span>
            </div>
          </div>
        );
      },
    },
    {
      accessorKey: "phoneNumber",
      header: () => <span className="font-semibold text-xs">Telepon / WhatsApp</span>,
      cell: ({ row }) => {
        const phone = row.original.phoneNumber;
        return phone ? (
          <div className="flex items-center gap-1.5 text-xs text-foreground">
            <Phone className="size-3.5 text-muted-foreground" />
            <span>{phone}</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground italic">-</span>
        );
      },
    },
    {
      accessorKey: "roles",
      header: () => <span className="font-semibold text-xs">Role & Akses</span>,
      cell: ({ row }) => {
        const roles = row.original.roles || [];
        return (
          <div className="flex flex-wrap gap-1">
            {roles.map((r) => (
              <Badge key={r.id} variant="secondary" className="gap-1 text-[11px] px-2 py-0.5 font-medium">
                <ShieldCheck className="size-3 text-primary" />
                {r.name}
              </Badge>
            ))}
            {roles.length === 0 && (
              <span className="text-xs text-muted-foreground italic">Tidak Ada Role</span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "isActive",
      header: () => <span className="font-semibold text-xs">Status Akun</span>,
      cell: ({ row }) => {
        const isActive = row.original.isActive;
        return isActive ? (
          <Badge variant="outline" className="bg-emerald-500/10 text-emerald-600 border-emerald-500/20 text-[11px]">
            Aktif
          </Badge>
        ) : (
          <Badge variant="outline" className="bg-muted text-muted-foreground text-[11px]">
            Non-Aktif
          </Badge>
        );
      },
    },
    {
      accessorKey: "createdAt",
      header: () => (
        <DataTableColumnHeader
          title="Tanggal Dibuat"
          sortKey="createdAt"
          currentSort={sort}
          currentOrder={order}
          onSortOrder={onSortOrder}
        />
      ),
      cell: ({ row }) => {
        const dateStr = row.original.createdAt;
        const formatted = dateStr
          ? new Date(dateStr).toLocaleDateString("id-ID", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })
          : "-";
        return <span className="text-xs text-muted-foreground">{formatted}</span>;
      },
    },
    {
      id: "actions",
      header: () => <span className="sr-only">Actions</span>,
      cell: ({ row }) => <UsersActions user={row.original} onEdit={onEdit} />,
    },
  ];
}
