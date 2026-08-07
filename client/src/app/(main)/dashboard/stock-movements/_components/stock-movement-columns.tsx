"use client";

import { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import {
  ArrowDownLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronRight,
  Eye,
  MoreVertical,
  Package,
  Trash2,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DataTableColumnHeader } from "@/components/ui/data-table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { StockMovement } from "@/types/entities/stock-movement.types";

interface StockMovementColumnsProps {
  sort?: string;
  order?: "asc" | "desc";
  onSortOrder?: (sortKey: string) => void;
  onViewDetail: (item: StockMovement) => void;
}

function formatDate(dateStr?: string | null): { date: string; time: string } {
  if (!dateStr) return { date: "-", time: "-" };
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return { date: "-", time: "-" };
    return {
      date: format(d, "dd MMM yyyy", { locale: localeID }),
      time: format(d, "HH:mm 'WIB'", { locale: localeID }),
    };
  } catch {
    return { date: "-", time: "-" };
  }
}

export function getStockMovementColumns({
  sort,
  order,
  onSortOrder,
  onViewDetail,
}: StockMovementColumnsProps): ColumnDef<StockMovement>[] {
  return [
    {
      id: "expander",
      header: () => null,
      cell: ({ row }) => (
        <Button
          variant="ghost"
          size="icon"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            row.toggleExpanded();
          }}
          className="size-7 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
          title={row.getIsExpanded() ? "Tutup rincian" : "Buka rincian inline"}
        >
          {row.getIsExpanded() ? (
            <ChevronDown className="size-4 text-primary shrink-0" />
          ) : (
            <ChevronRight className="size-4 shrink-0" />
          )}
        </Button>
      ),
    },
    {
      accessorKey: "movedAt",
      header: () => (
        <DataTableColumnHeader
          title="Waktu & Tanggal"
          sortKey="movedAt"
          currentSort={sort}
          currentOrder={order}
          onSortOrder={onSortOrder}
        />
      ),
      cell: ({ row }) => {
        const { date, time } = formatDate(
          row.original.movedAt || row.original.createdAt,
        );
        return (
          <div className="flex flex-col text-xs leading-tight">
            <span className="font-semibold text-foreground font-mono">
              {date}
            </span>
            <span className="text-[11px] text-muted-foreground font-mono">
              {time}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "rawMaterial",
      header: () => (
        <DataTableColumnHeader
          title="Bahan Baku & SKU"
          sortKey="rawMaterialId"
          currentSort={sort}
          currentOrder={order}
          onSortOrder={onSortOrder}
        />
      ),
      cell: ({ row }) => {
        const material = row.original.rawMaterial;
        return (
          <div className="flex flex-col space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="font-bold text-xs text-foreground">
                {material?.name || "Bahan Baku"}
              </span>
              {material?.code && (
                <Badge
                  variant="outline"
                  className="font-mono text-[10px] px-1.5 py-0 border-muted-foreground/20 text-muted-foreground"
                >
                  {material.code}
                </Badge>
              )}
            </div>
            {material?.stock !== undefined && (
              <span className="text-[11px] text-muted-foreground">
                Stok Gudang:{" "}
                <span className="font-medium text-foreground">
                  {material.stock} {material.unit}
                </span>
              </span>
            )}
          </div>
        );
      },
    },
    {
      accessorKey: "type",
      header: () => (
        <DataTableColumnHeader
          title="Jenis & Volume Mutasi"
          sortKey="type"
          currentSort={sort}
          currentOrder={order}
          onSortOrder={onSortOrder}
        />
      ),
      cell: ({ row }) => {
        const type = row.original.type;
        const qty = row.original.quantity;
        const unit = row.original.rawMaterial?.unit || "Unit";

        if (type === "IN") {
          return (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 text-xs font-semibold">
              <ArrowDownLeft className="size-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>
                + {qty} {unit}
              </span>
              <span className="text-[10px] font-normal opacity-80">
                (Stok Masuk)
              </span>
            </div>
          );
        }
        if (type === "OUT") {
          return (
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs font-semibold">
              <ArrowUpRight className="size-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
              <span>
                - {qty} {unit}
              </span>
              <span className="text-[10px] font-normal opacity-80">
                (Out Produksi)
              </span>
            </div>
          );
        }
        return (
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-800 dark:text-rose-300 text-xs font-semibold">
            <Trash2 className="size-3.5 text-rose-600 dark:text-rose-400 shrink-0" />
            <span>
              - {qty} {unit}
            </span>
            <span className="text-[10px] font-normal opacity-80">
              (Afval Waste)
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "order",
      header: () => (
        <DataTableColumnHeader
          title="Referensi Order / Tujuan"
          sortKey="orderId"
          currentSort={sort}
          currentOrder={order}
          onSortOrder={onSortOrder}
        />
      ),
      cell: ({ row }) => {
        const orderObj = row.original.order;
        if (!orderObj) {
          return (
            <Badge
              variant="secondary"
              className="text-[10px] font-normal px-2 py-0.5 border"
            >
              Stok Opname / Manual
            </Badge>
          );
        }
        return (
          <div className="flex flex-col space-y-0.5">
            <div className="flex items-center gap-1">
              <Package className="size-3 text-primary shrink-0" />
              <span className="font-mono text-xs font-bold text-foreground">
                {orderObj.orderNumber}
              </span>
            </div>
            {orderObj.customer && (
              <span className="text-[11px] text-muted-foreground truncate max-w-37.5">
                {orderObj.customer.name}
              </span>
            )}
          </div>
        );
      },
    },
    {
      id: "actions",
      header: () => (
        <div className="text-right text-xs font-semibold text-muted-foreground pr-2">
          Aksi
        </div>
      ),
      cell: ({ row }) => (
        <div className="flex items-center justify-end pr-1">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="size-8 rounded-xl hover:bg-accent"
              >
                <MoreVertical className="size-4 text-muted-foreground" />
                <span className="sr-only">Buka menu aksi</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 rounded-xl">
              <DropdownMenuItem
                onClick={() => onViewDetail(row.original)}
                className="gap-2 text-xs cursor-pointer font-medium"
              >
                <Eye className="size-3.5 text-primary" />
                Sheet Rincian
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ),
    },
  ];
}
