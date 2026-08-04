"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, Package } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/data-table";
import type { Product } from "@/types/entities/product.types";

import { ProductActions } from "./product-actions";

interface UseProductColumnsOptions {
  sort?: string;
  order?: "asc" | "desc";
  onSortOrder?: (sortKey: string, order?: "asc" | "desc" | "reset") => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
  formatRupiah: (amount: number) => string;
}

export function useProductColumns({
  sort,
  order,
  onSortOrder,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
  formatRupiah,
}: UseProductColumnsOptions): ColumnDef<Product>[] {
  return useMemo<ColumnDef<Product>[]>(
    () => [
      {
        accessorKey: "sku",
        header: () => (
          <DataTableColumnHeader
            title="Kode SKU"
            sortKey="sku"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => (
          <code className="rounded-md bg-muted/60 px-2 py-0.5 font-mono text-[11px] font-medium text-foreground border border-border/20">
            {row.original.sku}
          </code>
        ),
      },
      {
        accessorKey: "name",
        header: () => (
          <DataTableColumnHeader
            title="Nama & Deskripsi Produk"
            sortKey="name"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => {
          const product = row.original;
          return (
            <div className="flex items-center gap-3 py-1">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Package className="size-4" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-foreground">
                  {product.name}
                </span>
                {product.description && (
                  <span className="line-clamp-1 text-muted-foreground text-xs">
                    {product.description}
                  </span>
                )}
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "price",
        header: () => (
          <DataTableColumnHeader
            title="Harga Satuan"
            sortKey="price"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => (
          <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
            {formatRupiah(Number(row.original.price))}
          </span>
        ),
      },
      {
        accessorKey: "unit",
        header: "Satuan",
        cell: ({ row }) => (
          <Badge variant="outline" className="font-normal text-xs rounded-full">
            {row.original.unit}
          </Badge>
        ),
      },
      {
        accessorKey: "status",
        header: () => (
          <DataTableColumnHeader
            title="Status"
            sortKey="status"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) =>
          row.original.status === "ACTIVE" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="size-3" />
              Aktif
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground border border-border/30">
              Nonaktif
            </span>
          ),
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <ProductActions
            product={row.original}
            canUpdate={canUpdate}
            canDelete={canDelete}
            onEdit={onEdit}
            onDelete={onDelete}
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
      onEdit,
      onDelete,
      formatRupiah,
    ],
  );
}
