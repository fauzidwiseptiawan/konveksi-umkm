"use client";

import type { ColumnDef } from "@tanstack/react-table";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { CheckCircle2, Clock, Edit2, PlayCircle, SkipForward, User } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import type {
  ProductionLog,
  ProductionStage,
  ProductionStatus,
} from "@/types/entities/production-log.types";

const STAGE_LABELS: Record<ProductionStage, string> = {
  SCREEN_PREP: "1. Afdruk & Screen Prep",
  SETUP: "2. Setting Meja & Tinta",
  PRINTING: "3. Gesut & Sablon",
  CURING: "4. Curing & Heat Press",
  QC_CHECK: "5. Inspection & QC",
  PACKING: "6. Packing & Packaging",
};

const STATUS_CONFIG: Record<
  ProductionStatus,
  { label: string; variant: "default" | "secondary" | "destructive" | "outline"; icon: any }
> = {
  PENDING: { label: "Pending", variant: "secondary", icon: Clock },
  IN_PROGRESS: { label: "Sedang Dikerjakan", variant: "default", icon: PlayCircle },
  DONE: { label: "Selesai", variant: "default", icon: CheckCircle2 },
  SKIPPED: { label: "Dilewati", variant: "outline", icon: SkipForward },
};

interface GetColumnsOptions {
  onUpdate: (log: ProductionLog) => void;
  canUpdate?: boolean;
}

export function getProductionLogColumns({
  onUpdate,
  canUpdate = true,
}: GetColumnsOptions): ColumnDef<ProductionLog>[] {
  return [
    {
      accessorKey: "order.orderNumber",
      header: "Nomor SPK / Order",
      cell: ({ row }) => {
        const order = row.original.order;
        return (
          <div className="flex flex-col">
            <span className="font-mono font-bold text-xs text-foreground">
              {order?.orderNumber ?? "SPK Unnamed"}
            </span>
            <span className="text-[11px] text-muted-foreground">
              Pelanggan: {order?.customer?.name ?? "Umum"}
            </span>
          </div>
        );
      },
    },
    {
      accessorKey: "stage",
      header: "Tahap Produksi",
      cell: ({ row }) => {
        const stage = row.original.stage;
        return (
          <span className="font-semibold text-xs text-primary">
            {STAGE_LABELS[stage] ?? stage}
          </span>
        );
      },
    },
    {
      accessorKey: "status",
      header: "Status Tahap",
      cell: ({ row }) => {
        const status = row.original.status;
        const config = STATUS_CONFIG[status] ?? {
          label: status,
          variant: "outline",
          icon: Clock,
        };
        const Icon = config.icon;

        return (
          <Badge variant={config.variant} className="gap-1 text-[11px] font-medium">
            <Icon className="size-3" />
            {config.label}
          </Badge>
        );
      },
    },
    {
      accessorKey: "staff.name",
      header: "Operator Pabrik",
      cell: ({ row }) => {
        const staff = row.original.staff;
        return staff ? (
          <div className="flex items-center gap-1.5 text-xs font-medium">
            <User className="size-3.5 text-muted-foreground" />
            <span>{staff.name}</span>
          </div>
        ) : (
          <span className="text-xs text-muted-foreground italic">Belum Diatur</span>
        );
      },
    },
    {
      accessorKey: "startedAt",
      header: "Waktu Dimulai",
      cell: ({ row }) => {
        const val = row.original.startedAt;
        return val ? (
          <span className="font-mono text-xs text-muted-foreground">
            {format(new Date(val), "dd/MM/yyyy HH:mm", { locale: localeID })}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground italic">-</span>
        );
      },
    },
    {
      accessorKey: "completedAt",
      header: "Waktu Selesai",
      cell: ({ row }) => {
        const val = row.original.completedAt;
        return val ? (
          <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
            {format(new Date(val), "dd/MM/yyyy HH:mm", { locale: localeID })}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground italic">-</span>
        );
      },
    },
    {
      id: "actions",
      header: "Aksi",
      cell: ({ row }) => {
        const log = row.original;
        return (
          <Button
            variant="outline"
            size="sm"
            disabled={!canUpdate}
            onClick={() => onUpdate(log)}
            className="h-8 text-xs gap-1 rounded-xl"
          >
            <Edit2 className="size-3" /> Update Status
          </Button>
        );
      },
    },
  ];
}
