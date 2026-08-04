"use client";

import { Edit2, MoreVertical, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Product } from "@/types/entities/product.types";

interface ProductActionsProps {
  product: Product;
  canUpdate?: boolean;
  canDelete?: boolean;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
}

export function ProductActions({
  product,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
}: ProductActionsProps) {
  if (!canUpdate && !canDelete) return null;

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
            <DropdownMenuItem onClick={() => onEdit(product)}>
              <Edit2 className="mr-2 size-4" /> Edit Produk
            </DropdownMenuItem>
          )}
          {canDelete && onDelete && (
            <DropdownMenuItem
              onClick={() => onDelete(product)}
              className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
            >
              <Trash2 className="mr-2 size-4" /> Hapus Produk
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
