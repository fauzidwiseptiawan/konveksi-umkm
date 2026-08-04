"use client";

import { Edit2, MoreVertical, RefreshCw, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { RawMaterial } from "@/types/entities/raw-material.types";

interface RawMaterialActionsProps {
  material: RawMaterial;
  canUpdate?: boolean;
  canDelete?: boolean;
  canAdjust?: boolean;
  onEdit?: (mat: RawMaterial) => void;
  onDelete?: (mat: RawMaterial) => void;
  onAdjustStock?: (mat: RawMaterial) => void;
}

export function RawMaterialActions({
  material,
  canUpdate,
  canDelete,
  canAdjust,
  onEdit,
  onDelete,
  onAdjustStock,
}: RawMaterialActionsProps) {
  if (!canUpdate && !canDelete && !canAdjust) return null;

  return (
    <div className="text-right">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 rounded-lg">
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rounded-xl">
          {canAdjust && onAdjustStock && (
            <DropdownMenuItem onClick={() => onAdjustStock(material)}>
              <RefreshCw className="mr-2 size-4" />
              Penyesuaian Stok
            </DropdownMenuItem>
          )}
          {canUpdate && onEdit && (
            <DropdownMenuItem onClick={() => onEdit(material)}>
              <Edit2 className="mr-2 size-4" />
              Edit Bahan
            </DropdownMenuItem>
          )}
          {canDelete && onDelete && (
            <DropdownMenuItem
              onClick={() => onDelete(material)}
              className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
            >
              <Trash2 className="mr-2 size-4" />
              Hapus Bahan
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
