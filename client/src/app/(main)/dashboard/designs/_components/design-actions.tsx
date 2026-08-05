"use client";

import {
  Box,
  CheckCircle2,
  FileCode,
  Layers,
  MoreVertical,
  Trash2,
  UploadCloud,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Design } from "@/types/entities/design.types";

interface DesignActionsProps {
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

export function DesignActions({
  design,
  canUpdate,
  canDelete,
  onOpen2DStudio,
  onOpen3DPreview,
  onUploadMockup,
  onUploadVector,
  onApprove,
  onDelete,
}: DesignActionsProps) {
  return (
    <div className="text-right">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 rounded-lg">
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rounded-xl min-w-44">
          {onOpen2DStudio && (
            <DropdownMenuItem onClick={() => onOpen2DStudio(design)}>
              <Layers className="mr-2 size-4 text-primary" /> Buka 2D Studio
            </DropdownMenuItem>
          )}

          {onOpen3DPreview && (
            <DropdownMenuItem onClick={() => onOpen3DPreview(design)}>
              <Box className="mr-2 size-4 text-blue-500" /> Preview 3D WebGL
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          {canUpdate && onUploadMockup && (
            <DropdownMenuItem onClick={() => onUploadMockup(design)}>
              <UploadCloud className="mr-2 size-4" /> Unggah Revisi Mockup
            </DropdownMenuItem>
          )}

          {canUpdate && onUploadVector && (
            <DropdownMenuItem onClick={() => onUploadVector(design)}>
              <FileCode className="mr-2 size-4" /> Unggah File Vektor (AI/CDR)
            </DropdownMenuItem>
          )}

          {canUpdate && onApprove && design.status !== "APPROVED" && (
            <DropdownMenuItem onClick={() => onApprove(design)}>
              <CheckCircle2 className="mr-2 size-4 text-emerald-500" /> Disetujui (ACC)
            </DropdownMenuItem>
          )}

          {canDelete && onDelete && (
            <>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(design)}
                className="cursor-pointer text-destructive focus:bg-destructive/10 focus:text-destructive"
              >
                <Trash2 className="mr-2 size-4" /> Hapus Desain
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
