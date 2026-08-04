"use client";

import { Edit2, MoreVertical, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Role } from "@/types/entities/role.types";

interface RoleActionsProps {
  role: Role;
  canUpdate?: boolean;
  canDelete?: boolean;
  onEdit?: (role: Role) => void;
  onDelete?: (role: Role) => void;
}

export function RoleActions({
  role,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: RoleActionsProps) {
  const isSystem = ["SUPER_ADMIN", "ADMIN"].includes(role.code.toUpperCase());
  if (!canUpdate && (!canDelete || isSystem)) return null;

  return (
    <div className="text-right">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 rounded-lg">
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rounded-xl">
          {canUpdate && onEdit && (
            <DropdownMenuItem onClick={() => onEdit(role)}>
              <Edit2 className="mr-2 size-4" /> Edit Role & Hak Akses
            </DropdownMenuItem>
          )}
          {canDelete && !isSystem && onDelete && (
            <DropdownMenuItem
              onClick={() => onDelete(role)}
              className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
            >
              <Trash2 className="mr-2 size-4" /> Hapus Role
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
