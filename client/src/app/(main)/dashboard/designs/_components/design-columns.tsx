"use client";

import { useMemo } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { CheckCircle2, FileCode, Layers, Palette } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { DataTableColumnHeader } from "@/components/ui/data-table";
import type { Design } from "@/types/entities/design.types";

import { DesignActions } from "./design-actions";

interface UseDesignColumnsOptions {
  sort?: string;
  order?: "asc" | "desc";
  onSortOrder?: (sortKey: string, order?: "asc" | "desc" | "reset") => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  onOpen2DStudio?: (design: Design) => void;
  onOpen3DPreview?: (design: Design) => void;
  onUploadMockup?: (design: Design) => void;
  onUploadVector?: (design: Design) => void;
  onApprove?: (design: Design) => void;
  onDelete?: (design: Design) => void;
}

export function useDesignColumns({
  sort,
  order,
  onSortOrder,
  canUpdate,
  canDelete,
  onOpen2DStudio,
  onOpen3DPreview,
  onUploadMockup,
  onUploadVector,
  onApprove,
  onDelete,
}: UseDesignColumnsOptions): ColumnDef<Design>[] {
  return useMemo<ColumnDef<Design>[]>(
    () => [
      {
        accessorKey: "title",
        header: () => (
          <DataTableColumnHeader
            title="Judul Desain & SPK"
            sortKey="title"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => {
          const design = row.original;
          return (
            <div className="flex items-center gap-3 py-1">
              <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary">
                <Palette className="size-4" />
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-sm text-foreground">
                  {design.title}
                </span>
                <code className="font-mono text-[11px] text-muted-foreground">
                  SPK: {design.order?.orderNumber || "Umum"}
                </code>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "revisions",
        header: "Versi & File Vektor",
        cell: ({ row }) => {
          const revisions = row.original.revisions || [];
          const latest = row.original.latestRevision || revisions[0];

          return (
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="rounded-full text-xs font-normal">
                <Layers className="mr-1 size-3 text-primary" /> Rev #{revisions.length}
              </Badge>

              {latest?.vectorUrl && (
                <Badge variant="secondary" className="rounded-full text-[11px] font-medium bg-primary/10 text-primary border-primary/20">
                  <FileCode className="mr-1 size-3" /> Vektor Ada
                </Badge>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "status",
        header: () => (
          <DataTableColumnHeader
            title="Status Persetujuan"
            sortKey="status"
            currentSort={sort}
            currentOrder={order}
            onSortOrder={onSortOrder}
          />
        ),
        cell: ({ row }) => {
          const status = row.original.status;

          if (status === "APPROVED") {
            return (
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px]"
              >
                <CheckCircle2 className="size-3" /> Disetujui (ACC)
              </Badge>
            );
          }

          if (status === "SENT" || status === "IN_REVIEW") {
            return (
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[11px]"
              >
                Menunggu Review
              </Badge>
            );
          }

          if (status === "REVISION_REQUESTED") {
            return (
              <Badge
                variant="outline"
                className="gap-1 rounded-full border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px]"
              >
                Revisi Diminta
              </Badge>
            );
          }

          return (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-neutral-500/30 bg-neutral-500/10 text-neutral-600 dark:text-neutral-400 text-[11px]"
            >
              Draft
            </Badge>
          );
        },
      },
      {
        id: "actions",
        header: () => <span className="sr-only">Aksi</span>,
        cell: ({ row }) => (
          <DesignActions
            design={row.original}
            canUpdate={canUpdate}
            canDelete={canDelete}
            onOpen2DStudio={onOpen2DStudio}
            onOpen3DPreview={onOpen3DPreview}
            onUploadMockup={onUploadMockup}
            onUploadVector={onUploadVector}
            onApprove={onApprove}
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
      onOpen2DStudio,
      onOpen3DPreview,
      onUploadMockup,
      onUploadVector,
      onApprove,
      onDelete,
    ],
  );
}
