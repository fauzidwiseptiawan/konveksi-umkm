"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { AlertTriangle, Boxes, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/data-table";
import type { RawMaterial } from "@/types/entities/raw-material.types";

import { RawMaterialActions } from "./raw-material-actions";

interface UseRawMaterialColumnsOptions {
  sort?: string;
  order?: "asc" | "desc";
  onSortOrder?: (sortKey: string, order?: "asc" | "desc" | "reset") => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  canAdjust?: boolean;
  onEdit?: (mat: RawMaterial) => void;
  onDelete?: (mat: RawMaterial) => void;
  onAdjustStock?: (mat: RawMaterial) => void;
}

export function useRawMaterialColumns({
  sort,
  order,
  onSortOrder,
  canUpdate,
  canDelete,
  canAdjust,
  onEdit,
  onDelete,
  onAdjustStock,
}: UseRawMaterialColumnsOptions): ColumnDef<RawMaterial>[] {
  return useMemo<ColumnDef<RawMaterial>[]>(
    () => [
      {
        accessorKey: "code",
        header: () => (
          <DataTableColumnHeader
            title="Kode Bahan"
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
            title="Nama & Keterangan Bahan"
            sortKey="name"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => {
          const mat = row.original;
          return (
            <div className="flex items-center gap-3 py-1">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Boxes className="size-4" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-foreground">
                  {mat.name}
                </span>
                {mat.description && (
                  <span className="line-clamp-1 text-muted-foreground text-xs">
                    {mat.description}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "stock",
        header: () => (
          <DataTableColumnHeader
            title="Sisa Stok"
            sortKey="stock"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => {
          const mat = row.original;
          const isLow = mat.stock <= mat.minStock;
          return (
            <div className="flex items-baseline gap-1">
              <span
                className={`font-bold text-sm ${
                  isLow
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-foreground"
                }`}
              >
                {mat.stock}
              </span>
              <span className="text-muted-foreground text-xs">{mat.unit}</span>
            </div>
          );
        },
      },
      {
        accessorKey: "minStock",
        header: () => (
          <DataTableColumnHeader
            title="Batas Min. Stok"
            sortKey="minStock"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => (
          <span className="text-xs font-medium text-muted-foreground">
            {row.original.minStock} {row.original.unit}
          </span>
        ),
      },
      {
        accessorKey: "status",
        header: "Status Ketersediaan",
        cell: ({ row }) => {
          const mat = row.original;
          const isLow = mat.stock <= mat.minStock;

          return isLow ? (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px]"
            >
              <AlertTriangle className="size-3" />
              Stok Kritis
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px]"
            >
              <CheckCircle2 className="size-3" />
              Tercukupi
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <RawMaterialActions
            material={row.original}
            canUpdate={canUpdate}
            canDelete={canDelete}
            canAdjust={canAdjust}
            onEdit={onEdit}
            onDelete={onDelete}
            onAdjustStock={onAdjustStock}
          />
        ),
      },
    ],
    [
      sort,
      order,
      onSortOrder,
      canUpdate,
      canDelete,
      canAdjust,
      onEdit,
      onDelete,
      onAdjustStock,
    ],
  );
}
