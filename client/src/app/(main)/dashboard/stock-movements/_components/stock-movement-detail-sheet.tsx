"use client";

import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { ArrowDownLeft, ArrowUpRight, ArrowUpDown, Boxes, Calendar, FileText, Package, Trash2, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import type { StockMovement } from "@/types/entities/stock-movement.types";

interface StockMovementDetailSheetProps {
  item: StockMovement | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "-";
    return format(d, "dd MMMM yyyy, HH:mm", { locale: localeID });
  } catch {
    return "-";
  }
}

export function StockMovementDetailSheet({
  item,
  open,
  onOpenChange,
}: StockMovementDetailSheetProps) {
  if (!item) return null;

  const isPositive = item.type === "IN";
  const material = item.rawMaterial;
  const unit = material?.unit || "Unit";

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-md flex flex-col h-full p-0">
        <SheetHeader className="p-6 border-b pb-4">
          <SheetTitle className="flex items-center gap-2 text-foreground text-lg">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <ArrowUpDown className="size-4" />
            </div>
            Detail Rincian Mutasi Stok
          </SheetTitle>
          <SheetDescription className="text-xs">
            ID Referensi Transaksi Mutasi: <span className="font-mono text-foreground font-semibold">{item.id}</span>
          </SheetDescription>
        </SheetHeader>

        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
          {/* Status Badge & Movement Quantity */}
          <div className="rounded-2xl border bg-muted/30 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground font-medium">Jenis Pergerakan:</span>
              {item.type === "IN" ? (
                <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs px-3 py-1 gap-1.5 rounded-full">
                  <ArrowDownLeft className="size-3.5" /> STOK MASUK (IN)
                </Badge>
              ) : item.type === "OUT" ? (
                <Badge className="bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs px-3 py-1 gap-1.5 rounded-full">
                  <ArrowUpRight className="size-3.5" /> KELUAR PRODUKSI (OUT)
                </Badge>
              ) : (
                <Badge className="bg-rose-600 hover:bg-rose-700 text-white font-semibold text-xs px-3 py-1 gap-1.5 rounded-full">
                  <Trash2 className="size-3.5" /> AFVAL / WASTE
                </Badge>
              )}
            </div>

            <div className="flex items-center justify-between border-t pt-3">
              <span className="text-muted-foreground font-medium">Perubahan Jumlah:</span>
              <span
                className={`text-lg font-extrabold font-mono ${
                  isPositive
                    ? "text-emerald-600 dark:text-emerald-400"
                    : "text-rose-600 dark:text-rose-400"
                }`}
              >
                {isPositive ? `+${item.quantity}` : `-${item.quantity}`} {unit}
              </span>
            </div>
          </div>

          {/* Bahan Baku Info Card */}
          <div className="rounded-2xl border p-4 space-y-2.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Boxes className="size-3.5 text-primary" /> Informasi Bahan Baku
            </h4>
            <div className="space-y-1 pt-1">
              <span className="font-bold text-sm text-foreground block">
                {material?.name || "-"}
              </span>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Kode Bahan:</span>
                <span className="font-mono text-foreground font-semibold">{material?.code || "-"}</span>
              </div>
              <div className="flex items-center justify-between text-muted-foreground">
                <span>Stok Terakhir:</span>
                <span className="font-semibold text-foreground">{material?.stock} {unit}</span>
              </div>
            </div>
          </div>

          {/* Order Reference Info */}
          <div className="rounded-2xl border p-4 space-y-2.5">
            <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Package className="size-3.5 text-primary" /> Referensi Pesanan / Order
            </h4>
            {item.order ? (
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground">Nomor Order:</span>
                  <span className="font-mono font-bold text-foreground">{item.order.orderNumber}</span>
                </div>
                {item.order.customer && (
                  <div className="flex items-center justify-between">
                    <span className="text-muted-foreground">Pelanggan:</span>
                    <span className="font-semibold text-foreground flex items-center gap-1">
                      <User className="size-3 text-primary" /> {item.order.customer.name}
                    </span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-muted-foreground italic pt-1">
                Tidak terhubung ke order pesanan spesifik (Manual / Stock Opname).
              </p>
            )}
          </div>

          {/* Timestamp Info */}
          <div className="rounded-2xl border p-4 space-y-2">
            <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
              <Calendar className="size-3.5 text-primary" /> Tanggal & Waktu Waktu
            </h4>
            <div className="flex items-center justify-between text-muted-foreground pt-1">
              <span>Waktu Mutasi:</span>
              <span className="font-medium text-foreground">{formatDate(item.movedAt || item.createdAt)}</span>
            </div>
            <div className="flex items-center justify-between text-muted-foreground">
              <span>Dicatat Pada:</span>
              <span className="font-medium text-foreground">{formatDate(item.createdAt)}</span>
            </div>
          </div>

          {/* Keterangan Notes */}
          {item.notes && (
            <div className="rounded-2xl border p-4 space-y-1.5">
              <h4 className="font-bold text-xs uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <FileText className="size-3.5 text-primary" /> Catatan Keterangan
              </h4>
              <p className="bg-muted/40 p-3 rounded-xl text-muted-foreground text-xs leading-relaxed border">
                {item.notes}
              </p>
            </div>
          )}
        </div>

        <div className="p-4 border-t bg-muted/20">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="w-full rounded-xl text-xs"
          >
            Tutup
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
