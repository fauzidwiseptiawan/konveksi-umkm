"use client";

import { Boxes, Calendar, Layers, Package, Phone, User } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ColumnId, Task } from "./types";

interface TaskCardProps {
  task: Task;
  columnId?: ColumnId;
  isOverlay?: boolean;
}

export function TaskCard({ task, isOverlay = false }: TaskCardProps) {
  const formatRupiah = (amount: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return null;
    try {
      return new Date(dateStr).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  return (
    <article
      className={cn(
        "group relative flex flex-col gap-3 rounded-2xl border border-border/60 bg-card p-4 text-card-foreground shadow-2xs transition-all duration-200 hover:border-primary/40 hover:shadow-sm cursor-grab active:cursor-grabbing",
        isOverlay && "w-72 rotate-2 shadow-lg border-primary/50 bg-card/95 backdrop-blur-md",
      )}
    >
      {/* Header: Order Number & Sablon Technique */}
      <div className="flex items-center justify-between gap-2">
        <code className="rounded-md bg-primary/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-primary border border-primary/20">
          {task.orderNumber}
        </code>
        {task.sablonTechnique && (
          <Badge
            variant="outline"
            className="text-[10px] font-medium rounded-full bg-muted/60"
          >
            <Layers className="mr-1 size-3 text-primary" />
            {task.sablonTechnique}
          </Badge>
        )}
      </div>

      {/* Body: Customer Name & Phone */}
      <div className="space-y-1">
        <div className="flex items-center gap-2 text-foreground font-semibold text-sm">
          <User className="size-4 text-muted-foreground shrink-0" />
          <span className="truncate">{task.customerName}</span>
        </div>
        {task.customerPhone && (
          <div className="flex items-center gap-2 text-muted-foreground text-xs">
            <Phone className="size-3.5 shrink-0" />
            <span>{task.customerPhone}</span>
          </div>
        )}
      </div>

      {/* Footer: Amount, Deadline, & Items */}
      <div className="flex flex-col gap-2 border-t border-border/40 pt-2.5">
        <div className="flex items-center justify-between">
          <span className="font-bold text-sm text-emerald-600 dark:text-emerald-400">
            {formatRupiah(task.totalAmount)}
          </span>
          <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
            <Package className="size-3.5 text-primary" />
            {task.itemCount} item
          </span>
        </div>

        {task.rawOrder?.productionLogs && task.rawOrder.productionLogs.length > 0 && (
          <div className="flex items-center justify-between text-[10px] text-muted-foreground bg-muted/40 px-2.5 py-1 rounded-lg border border-border/40">
            <span className="font-medium text-foreground flex items-center gap-1">
              <Boxes className="size-3 text-primary" /> Tahap Pabrik
            </span>
            <span className="font-mono font-bold text-primary">
              {task.rawOrder.productionLogs.filter((l: any) => l.status === "DONE").length}/{task.rawOrder.productionLogs.length} Selesai
            </span>
          </div>
        )}

        {task.deadline && (
          <div className="flex items-center gap-1.5 text-[11px] text-muted-foreground bg-muted/30 px-2 py-1 rounded-lg">
            <Calendar className="size-3 text-amber-500 shrink-0" />
            <span>Deadline: {formatDate(task.deadline)}</span>
          </div>
        )}
      </div>
    </article>
  );
}
