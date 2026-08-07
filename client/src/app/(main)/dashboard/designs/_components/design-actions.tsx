"use client";

import {
  Box,
  CheckCircle2,
  Copy,
  FileCode,
  Layers,
  Lock,
  MoreVertical,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";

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
  const isApproved = design.status === "APPROVED";
  const isRevisionRequested = design.status === "REVISION_REQUESTED";
  const hasRevisions =
    (design.revisions && design.revisions.length > 0) ||
    (design.activeVersion !== undefined && design.activeVersion > 0) ||
    Boolean(design.latestRevision);

  const handleCopyPublicLink = () => {
    if (!hasRevisions) {
      toast.error("Belum bisa menyalin link: unggah mockup pratinjau terlebih dahulu.");
      return;
    }
    if (!design.publicToken) {
      toast.error("Link review publik belum tersedia.");
      return;
    }
    const publicUrl = `${window.location.origin}/customer/designs/${design.publicToken}`;
    navigator.clipboard.writeText(publicUrl);
    toast.success("Link review pelanggan berhasil disalin ke clipboard!");
  };

  return (
    <div className="text-right">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" className="size-8 rounded-lg">
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rounded-xl min-w-52">
          {/* Canvas & 3D Preview Tools */}
          {onOpen2DStudio && (
            <DropdownMenuItem onClick={() => onOpen2DStudio(design)} className="cursor-pointer">
              <Layers className="mr-2 size-4 text-primary" /> Buka 2D Studio
            </DropdownMenuItem>
          )}

          {onOpen3DPreview && (
            <DropdownMenuItem onClick={() => onOpen3DPreview(design)} className="cursor-pointer">
              <Box className="mr-2 size-4 text-blue-500" /> Preview 3D WebGL
            </DropdownMenuItem>
          )}

          {/* Salin Link Review Customer: Hanya tampil jika sudah ada file mockup yang diunggah */}
          {design.publicToken && hasRevisions && (
            <DropdownMenuItem onClick={handleCopyPublicLink} className="cursor-pointer">
              <Copy className="mr-2 size-4 text-amber-500" /> Salin Link Review Customer
            </DropdownMenuItem>
          )}

          <DropdownMenuSeparator />

          {/* Contextual Upload Actions based on Design Status */}
          {canUpdate && onUploadMockup && (
            <DropdownMenuItem
              onClick={() => !isApproved && onUploadMockup(design)}
              disabled={isApproved}
              className={isApproved ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
            >
              {isApproved ? (
                <>
                  <Lock className="mr-2 size-4 text-muted-foreground" /> Upload Mockup (Terkunci)
                </>
              ) : isRevisionRequested ? (
                <>
                  <UploadCloud className="mr-2 size-4 text-rose-500 font-semibold" /> Upload Revisi Mockup Baru
                </>
              ) : !hasRevisions ? (
                <>
                  <UploadCloud className="mr-2 size-4 text-primary" /> Unggah Mockup Pertama *
                </>
              ) : (
                <>
                  <UploadCloud className="mr-2 size-4" /> Unggah Mockup Pratinjau
                </>
              )}
            </DropdownMenuItem>
          )}

          {canUpdate && onUploadVector && (
            <DropdownMenuItem
              onClick={() => !isApproved && onUploadVector(design)}
              disabled={isApproved}
              className={isApproved ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
            >
              {isApproved ? (
                <>
                  <Lock className="mr-2 size-4 text-muted-foreground" /> Upload Vektor (Terkunci)
                </>
              ) : (
                <>
                  <FileCode className="mr-2 size-4 text-indigo-500" /> Unggah File Vektor Cetak
                </>
              )}
            </DropdownMenuItem>
          )}

          {/* Approve Action: Hanya tampil jika SUDAH ada file mockup yang diunggah (hasRevisions = true) */}
          {canUpdate && onApprove && !isApproved && hasRevisions && (
            <DropdownMenuItem onClick={() => onApprove(design)} className="cursor-pointer">
              <CheckCircle2 className="mr-2 size-4 text-emerald-500" /> Setujui Desain (ACC)
            </DropdownMenuItem>
          )}

          {/* Delete Action */}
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
