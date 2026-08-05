"use client";

import { Boxes, CheckCircle2, Clock, PlayCircle, SkipForward } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { ProductionLog } from "@/types/entities/production-log.types";

interface ProductionLogKpiCardsProps {
  logs: ProductionLog[];
  total: number;
}

export function ProductionLogKpiCards({ logs, total }: ProductionLogKpiCardsProps) {
  const pendingCount = logs.filter((l) => l.status === "PENDING").length;
  const inProgressCount = logs.filter((l) => l.status === "IN_PROGRESS").length;
  const doneCount = logs.filter((l) => l.status === "DONE").length;
  const skippedCount = logs.filter((l) => l.status === "SKIPPED").length;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <Card className="rounded-xl border shadow-xs bg-card">
        <CardContent className="p-3 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium text-muted-foreground">Total Log Tahap</span>
            <p className="text-xl font-bold text-foreground">{total}</p>
          </div>
          <div className="grid size-9 place-items-center rounded-lg bg-primary/10 text-primary">
            <Boxes className="size-4" />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border shadow-xs bg-card">
        <CardContent className="p-3 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium text-muted-foreground">Sedang Dikerjakan</span>
            <p className="text-xl font-bold text-amber-600 dark:text-amber-400">{inProgressCount}</p>
          </div>
          <div className="grid size-9 place-items-center rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400">
            <PlayCircle className="size-4" />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border shadow-xs bg-card">
        <CardContent className="p-3 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium text-muted-foreground">Selesai Tahap</span>
            <p className="text-xl font-bold text-emerald-600 dark:text-emerald-400">{doneCount}</p>
          </div>
          <div className="grid size-9 place-items-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="size-4" />
          </div>
        </CardContent>
      </Card>

      <Card className="rounded-xl border shadow-xs bg-card">
        <CardContent className="p-3 flex items-center justify-between">
          <div className="space-y-0.5">
            <span className="text-[11px] font-medium text-muted-foreground">Menunggu / Dilewati</span>
            <p className="text-xl font-bold text-muted-foreground">{pendingCount + skippedCount}</p>
          </div>
          <div className="grid size-9 place-items-center rounded-lg bg-muted text-muted-foreground">
            <Clock className="size-4" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
