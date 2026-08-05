import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import {
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  ExternalLink,
  Package,
  User,
  AlertCircle,
  Tag,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { useProductionLogsByOrder } from "@/hooks/queries/use-production-log-queries";
import type { Order } from "@/types/entities/order.types";

interface EventDetailSheetProps {
  order: Order | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const STATUS_BADGE_VARIANTS: Record<
  string,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  PENDING: { label: "Pending", variant: "secondary" },
  CONFIRMED: { label: "Dikonfirmasi", variant: "default" },
  DESIGN: { label: "Approval Desain", variant: "outline" },
  IN_PRODUCTION: { label: "Dalam Produksi", variant: "default" },
  QC: { label: "Quality Control", variant: "outline" },
  READY: { label: "Siap Kirim", variant: "default" },
  DELIVERED: { label: "Terkirim", variant: "default" },
  CANCELLED: { label: "Dibatalkan", variant: "destructive" },
};

export function EventDetailSheet({
  order,
  open,
  onOpenChange,
}: EventDetailSheetProps) {
  if (!order) return null;

  const now = new Date();
  const deadlineDate = order.deadline ? new Date(order.deadline) : null;
  
  let deadlineBadge = null;
  if (deadlineDate && !["DELIVERED", "CANCELLED"].includes(order.status)) {
    const diffMs = deadlineDate.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 3600 * 24));

    if (diffDays < 0) {
      deadlineBadge = (
        <Badge variant="destructive" className="gap-1">
          <AlertCircle className="size-3" />
          Overdue ({Math.abs(diffDays)} hari terlewat)
        </Badge>
      );
    } else if (diffDays <= 3) {
      deadlineBadge = (
        <Badge variant="outline" className="border-amber-500 bg-amber-500/10 text-amber-600 gap-1 dark:text-amber-400">
          <Clock className="size-3" />
          Tenggat H-{diffDays}
        </Badge>
      );
    } else {
      deadlineBadge = (
        <Badge variant="outline" className="border-emerald-500 bg-emerald-500/10 text-emerald-600 gap-1 dark:text-emerald-400">
          <CheckCircle2 className="size-3" />
          Tepat Waktu (H-{diffDays})
        </Badge>
      );
    }
  }

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);

  const statusConfig = STATUS_BADGE_VARIANTS[order.status] ?? {
    label: order.status,
    variant: "outline",
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0"
      >
        <div className="flex flex-col h-full w-full">
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <div className="flex items-center justify-between gap-2 pr-6">
              <Badge variant="outline" className="font-mono text-xs">
                {order.orderNumber}
              </Badge>
              <div className="flex items-center gap-2">
                <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
                {deadlineBadge}
              </div>
            </div>
            <SheetTitle className="text-xl font-bold mt-2">
              Pesanan: {order.customer?.name ?? "Pelanggan Unnamed"}
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Dibuat pada {format(new Date(order.orderedAt), "dd MMMM yyyy, HH:mm", { locale: localeID })}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="grid gap-4 text-sm">
              {/* Section Customer & Production Specs */}
              <div className="grid grid-cols-2 gap-3 rounded-lg bg-muted/40 p-3">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <User className="size-3" /> Pelanggan
                  </span>
                  <span className="font-medium">{order.customer?.name}</span>
                  {order.customer?.phone && (
                    <span className="text-xs text-muted-foreground">{order.customer.phone}</span>
                  )}
                </div>

                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Tag className="size-3" /> Spesifikasi Sablon
                  </span>
                  <span className="font-medium">
                    {order.sablonTechnique || "Standar / Custom"}
                  </span>
                  {order.colorCount && (
                    <span className="text-xs text-muted-foreground">
                      {order.colorCount} Warna Sablon
                    </span>
                  )}
                </div>

                <div className="flex flex-col gap-1 col-span-2 pt-2 border-t">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <CalendarIcon className="size-3" /> Tanggal Deadline Pengiriman
                  </span>
                  <span className="font-semibold text-foreground">
                    {order.deadline
                      ? format(new Date(order.deadline), "EEEE, dd MMMM yyyy", { locale: localeID })
                      : "Belum Diatur"}
                  </span>
                </div>
              </div>

              {/* Rincian Item Pakaian */}
              <div>
                <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                  <Package className="size-3.5" /> Rincian Item Pakaian ({order.items?.length ?? 0} Item)
                </h4>
                {order.items && order.items.length > 0 ? (
                  <div className="max-h-40 overflow-y-auto rounded-md border text-xs divide-y">
                    {order.items.map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-2">
                        <div>
                          <span className="font-medium">{item.product?.name ?? "Item Konveksi"}</span>
                          {item.size && (
                            <Badge variant="secondary" className="ml-2 px-1.5 py-0 text-[10px]">
                              {item.size}
                            </Badge>
                          )}
                        </div>
                        <div className="text-right">
                          <span className="font-semibold">{item.quantity} pcs</span>
                          <span className="text-muted-foreground block text-[10px]">
                            @{formatCurrency(Number(item.unitPrice))}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground italic">Belum ada rincian item produk.</p>
                )}
              </div>

              {/* Summary Total */}
              <div className="flex items-center justify-between rounded-lg bg-primary/5 p-3 border border-primary/20">
                <span className="font-medium text-xs text-muted-foreground">Total Nilai Order</span>
                <span className="text-base font-bold text-primary">
                  {formatCurrency(Number(order.totalAmount))}
                </span>
              </div>

              {/* Tahap Produksi Timeline */}
              <OrderProductionTimeline orderId={order.id} />
            </div>
          </div>

          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button variant="outline" onClick={() => onOpenChange(false)}>
              Tutup
            </Button>
            <Button asChild>
              <Link href="/dashboard/crm">
                Lihat Detail Order <ExternalLink className="ml-1.5 size-3.5" />
              </Link>
            </Button>
          </SheetFooter>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function OrderProductionTimeline({ orderId }: { orderId: string }) {
  const { data: logs = [], isLoading } = useProductionLogsByOrder(orderId);

  if (isLoading) {
    return (
      <div className="p-3 text-center text-xs text-muted-foreground italic">
        Memuat timeline tahap produksi...
      </div>
    );
  }

  if (logs.length === 0) {
    return null;
  }

  const doneCount = logs.filter((l) => l.status === "DONE").length;

  return (
    <div className="space-y-2 pt-2 border-t">
      <div className="flex items-center justify-between">
        <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1">
          <Clock className="size-3.5" /> Progress 6 Tahap Produksi ({doneCount}/{logs.length} Selesai)
        </h4>
        <Link
          href="/dashboard/production-logs"
          className="text-[11px] font-medium text-primary hover:underline flex items-center gap-1"
        >
          Buka Dashboard Log <ExternalLink className="size-3" />
        </Link>
      </div>

      <div className="space-y-1.5">
        {logs.map((log) => (
          <div
            key={log.id}
            className={`flex items-center justify-between p-2 rounded-lg border text-xs ${
              log.status === "DONE"
                ? "border-emerald-500/30 bg-emerald-500/5 text-foreground"
                : log.status === "IN_PROGRESS"
                  ? "border-amber-500/50 bg-amber-500/5 font-semibold text-foreground"
                  : "border-border/60 bg-muted/20 text-muted-foreground"
            }`}
          >
            <div className="flex items-center gap-2">
              <span className="font-medium text-[11px]">{log.stage}</span>
            </div>
            <Badge
              variant={
                log.status === "DONE"
                  ? "default"
                  : log.status === "IN_PROGRESS"
                    ? "secondary"
                    : "outline"
              }
              className="text-[10px] px-1.5 py-0"
            >
              {log.status}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
}
