"use client";

import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { ArrowDownLeft, ArrowUpRight, Eye, Package, Trash2, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { StockMovement } from "@/types/entities/stock-movement.types";

interface StockMovementGridCardProps {
  item: StockMovement;
  onViewDetail: (item: StockMovement) => void;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "-";
    return format(d, "dd MMM yyyy, HH:mm", { locale: localeID });
  } catch {
    return "-";
  }
}

export function StockMovementGridCard({
  item,
  onViewDetail,
}: StockMovementGridCardProps) {
  const isPositive = item.type === "IN";
  const material = item.rawMaterial;
  const unit = material?.unit || "Unit";

  return (
    <Card className="rounded-2xl border bg-card/60 shadow-xs hover:shadow-md transition-all overflow-hidden flex flex-col justify-between">
      <CardContent className="p-4 space-y-3.5 flex-1 flex flex-col justify-between">
        {/* Card Header: Type Badge & Date */}
        <div className="flex items-center justify-between gap-2 border-b pb-3">
          {item.type === "IN" ? (
            <Badge variant="outline" className="border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 font-semibold text-xs px-2.5 py-0.5 gap-1 rounded-md">
              <ArrowDownLeft className="size-3 text-emerald-600 dark:text-emerald-400" /> Masuk (IN)
            </Badge>
          ) : item.type === "OUT" ? (
            <Badge variant="outline" className="border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300 font-semibold text-xs px-2.5 py-0.5 gap-1 rounded-md">
              <ArrowUpRight className="size-3 text-amber-600 dark:text-amber-400" /> Out Produksi
            </Badge>
          ) : (
            <Badge variant="outline" className="border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-300 font-semibold text-xs px-2.5 py-0.5 gap-1 rounded-md">
              <Trash2 className="size-3 text-rose-600 dark:text-rose-400" /> Afval Waste
            </Badge>
          )}

          <span className="text-[11px] text-muted-foreground font-mono">
            {formatDate(item.movedAt || item.createdAt)}
          </span>
        </div>

        {/* Material & Quantity Block */}
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-0.5 min-w-0 flex-1">
              <h3 className="font-bold text-sm text-foreground truncate" title={material?.name}>
                {material?.name || "Bahan Baku"}
              </h3>
              {material?.code && (
                <Badge variant="outline" className="font-mono text-[10px] px-1.5 py-0 border-muted-foreground/20 text-muted-foreground">
                  {material.code}
                </Badge>
              )}
            </div>

            <div
              className={`px-2.5 py-1 rounded-xl text-xs font-bold font-mono shrink-0 border ${
                isPositive
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-700 dark:text-emerald-300"
                  : "bg-muted border-border text-foreground"
              }`}
            >
              {isPositive ? `+${item.quantity}` : `-${item.quantity}`} {unit}
            </div>
          </div>

          {material?.stock !== undefined && (
            <div className="text-[11px] text-muted-foreground bg-muted/40 p-2 rounded-xl border flex items-center justify-between">
              <span>Sisa Stok Gudang:</span>
              <span className="font-bold text-foreground font-mono">{material.stock} {unit}</span>
            </div>
          )}
        </div>

        {/* Order Reference */}
        <div className="space-y-1.5 text-xs pt-1 border-t">
          <span className="text-[11px] text-muted-foreground block font-medium">Referensi Transaksi:</span>
          {item.order ? (
            <div className="flex flex-col space-y-0.5 bg-muted/30 p-2 rounded-xl border">
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-foreground">
                <Package className="size-3 text-primary shrink-0" />
                <span>{item.order.orderNumber}</span>
              </div>
              {item.order.customer && (
                <span className="text-[11px] text-muted-foreground flex items-center gap-1">
                  <User className="size-3 text-muted-foreground" /> {item.order.customer.name}
                </span>
              )}
            </div>
          ) : (
            <Badge variant="secondary" className="text-[10px] font-normal px-2 py-0.5 border">
              Stok Opname / Manual
            </Badge>
          )}

          {item.notes && (
            <p className="text-[11px] text-muted-foreground line-clamp-2 bg-muted/20 p-2 rounded-xl border italic">
              &ldquo;{item.notes}&rdquo;
            </p>
          )}
        </div>

        {/* Footer Action */}
        <div className="pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onViewDetail(item)}
            className="w-full rounded-xl text-xs gap-1.5 font-semibold hover:bg-primary/10 hover:text-primary hover:border-primary/30"
          >
            <Eye className="size-3.5 text-primary" /> Rincian Mutasi
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
