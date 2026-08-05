"use client";

import { CheckCircle2, Clock, FileCode, Layers, Palette } from "lucide-react";

import { AppImage } from "@/components/ui/app-image";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Design } from "@/types/entities/design.types";

import { DesignActions } from "./design-actions";

interface DesignGridCardProps {
  design: Design;
  canUpdate?: boolean;
  canDelete?: boolean;
  onOpen2DStudio?: (design: Design) => void;
  onOpen3DPreview?: (design: Design) => void;
  onUploadMockup?: (design: Design) => void;
  onUploadVector?: (design: Design) => void;
  onApprove?: (design: Design) => void;
  onDelete?: (design: Design) => void;
}

export function DesignGridCard({
  design,
  canUpdate,
  canDelete,
  onOpen2DStudio,
  onOpen3DPreview,
  onUploadMockup,
  onUploadVector,
  onApprove,
  onDelete,
}: DesignGridCardProps) {
  const latestRevision = design.latestRevision || design.revisions?.[0];
  const revisionCount = design.revisions?.length || 0;

  return (
    <Card className="group relative overflow-hidden shadow-none rounded-2xl border border-border/50 bg-card transition-all duration-300 hover:border-primary/40 hover:shadow-md">
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary group-hover:scale-105 transition-transform">
            <Palette className="size-5" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
              {design.title}
            </span>
            <code className="font-mono text-[11px] text-muted-foreground/80">
              SPK: {design.order?.orderNumber || "Umum"}
            </code>
          </div>
        </div>

        <DesignActions
          design={design}
          canUpdate={canUpdate}
          canDelete={canDelete}
          onOpen2DStudio={onOpen2DStudio}
          onOpen3DPreview={onOpen3DPreview}
          onUploadMockup={onUploadMockup}
          onUploadVector={onUploadVector}
          onApprove={onApprove}
          onDelete={onDelete}
        />
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Mockup Image Preview Thumbnail */}
        <div className="relative">
          <AppImage
            src={latestRevision?.mockupUrl || latestRevision?.filePngUrl || latestRevision?.fileUrl}
            alt={design.title || "Mockup Desain"}
            className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
            containerClassName="relative h-44 w-full overflow-hidden rounded-xl border border-border/40 bg-muted/30 flex items-center justify-center"
            fallbackText="Pratinjau Belum Diunggah"
          />

          {latestRevision?.vectorUrl && (
            <Badge
              variant="secondary"
              className="absolute right-2 top-2 gap-1 rounded-md text-[10px] bg-background/80 backdrop-blur-md border border-border/40"
            >
              <FileCode className="size-3 text-primary" /> File Vektor
            </Badge>
          )}
        </div>

        {/* Footer Info */}
        <div className="flex items-center justify-between border-t border-border/30 pt-3">
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="size-3.5" />
            <span>Rev. #{revisionCount}</span>
          </div>

          {design.status === "APPROVED" ? (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px]"
            >
              <CheckCircle2 className="size-3" /> Disetujui (ACC)
            </Badge>
          ) : design.status === "SENT" || design.status === "IN_REVIEW" ? (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-blue-500/30 bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[11px]"
            >
              Menunggu Review
            </Badge>
          ) : design.status === "REVISION_REQUESTED" ? (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400 text-[11px]"
            >
              Revisi Diminta
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-neutral-500/30 bg-neutral-500/10 text-neutral-600 dark:text-neutral-400 text-[11px]"
            >
              Draft
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
