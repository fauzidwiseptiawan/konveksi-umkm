"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type {
  ProductionLog,
  ProductionStage,
  ProductionStatus,
} from "@/types/entities/production-log.types";
import {
  CheckCircle2,
  Clock,
  Edit2,
  PlayCircle,
  SkipForward,
  User,
} from "lucide-react";

interface ProductionPipelineBoardProps {
  logs: ProductionLog[];
  onUpdate: (log: ProductionLog) => void;
  canUpdate?: boolean;
}

const STAGES: { key: ProductionStage; label: string; number: number }[] = [
  { key: "SCREEN_PREP", label: "Afdruk & Screen Prep", number: 1 },
  { key: "SETUP", label: "Setting Meja & Tinta", number: 2 },
  { key: "PRINTING", label: "Gesut & Sablon", number: 3 },
  { key: "CURING", label: "Curing & Press", number: 4 },
  { key: "QC_CHECK", label: "Quality Control", number: 5 },
  { key: "PACKING", label: "Packing & Kirim", number: 6 },
];

const STATUS_ICONS: Record<ProductionStatus, any> = {
  PENDING: Clock,
  IN_PROGRESS: PlayCircle,
  DONE: CheckCircle2,
  SKIPPED: SkipForward,
};

export function ProductionPipelineBoard({
  logs,
  onUpdate,
  canUpdate = true,
}: ProductionPipelineBoardProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {STAGES.map((stageItem) => {
        const stageLogs = logs.filter((l) => l.stage === stageItem.key);
        const inProgressCount = stageLogs.filter(
          (l) => l.status === "IN_PROGRESS",
        ).length;
        const doneCount = stageLogs.filter((l) => l.status === "DONE").length;

        return (
          <Card
            key={stageItem.key}
            className="rounded-xl border shadow-xs flex flex-col bg-card"
          >
            <CardHeader className="p-3.5 pb-2 border-b flex flex-row items-center justify-between space-y-0 bg-muted/20">
              <div className="flex items-center gap-2">
                <span className="grid size-6 place-items-center rounded-full bg-primary text-primary-foreground font-bold text-xs">
                  {stageItem.number}
                </span>
                <CardTitle className="text-xs font-bold text-foreground">
                  {stageItem.label}
                </CardTitle>
              </div>
              <div className="flex items-center gap-1">
                {inProgressCount > 0 && (
                  <Badge
                    variant="default"
                    className="text-[10px] px-1.5 py-0 bg-amber-600"
                  >
                    {inProgressCount} jalan
                  </Badge>
                )}
                <Badge variant="outline" className="text-[10px] font-mono">
                  {doneCount}/{stageLogs.length} selesai
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="p-3 flex-1 space-y-2.5 max-h-100 overflow-y-auto">
              {stageLogs.length === 0 ? (
                <div className="p-4 text-center text-xs text-muted-foreground italic rounded-lg border border-dashed">
                  Belum ada pesanan di tahap ini
                </div>
              ) : (
                stageLogs.map((log) => {
                  const StatusIcon = STATUS_ICONS[log.status] ?? Clock;
                  const isDone = log.status === "DONE";
                  const isInProgress = log.status === "IN_PROGRESS";

                  return (
                    <div
                      key={log.id}
                      className={`p-3 rounded-lg border text-xs space-y-2 transition-all ${
                        isInProgress
                          ? "border-amber-500/50 bg-amber-500/5 shadow-2xs"
                          : isDone
                            ? "border-emerald-500/30 bg-emerald-500/5"
                            : "border-border/60 bg-background"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-xs text-foreground">
                          {log.order?.orderNumber ?? "SPK Unnamed"}
                        </span>
                        <Badge
                          variant={
                            isInProgress
                              ? "default"
                              : isDone
                                ? "outline"
                                : "secondary"
                          }
                          className={`text-[10px] gap-1 ${
                            isInProgress
                              ? "bg-amber-600 hover:bg-amber-700"
                              : ""
                          }`}
                        >
                          <StatusIcon className="size-3" />
                          {log.status}
                        </Badge>
                      </div>

                      <div className="text-[11px] text-muted-foreground flex items-center justify-between">
                        <span>
                          Pelanggan: {log.order?.customer?.name ?? "Umum"}
                        </span>
                        {log.staff && (
                          <span className="flex items-center gap-1 font-medium text-foreground">
                            <User className="size-3" /> {log.staff.name}
                          </span>
                        )}
                      </div>

                      {log.notes && (
                        <p className="text-[11px] text-muted-foreground italic bg-muted/40 p-1.5 rounded-md">
                          &quot;{log.notes}&quot;
                        </p>
                      )}

                      <div className="pt-1 flex justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={!canUpdate}
                          onClick={() => onUpdate(log)}
                          className="h-7 text-[11px] gap-1 rounded-lg"
                        >
                          <Edit2 className="size-3" /> Update Status
                        </Button>
                      </div>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
