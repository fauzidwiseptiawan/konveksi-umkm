"use client";

import { FileUp, Loader2, UploadCloud } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  useUploadRevision,
  useUploadVector,
} from "@/hooks/queries/use-design-queries";
import { ApiClientError } from "@/services/api-client";
import type { Design } from "@/types/entities/design.types";

interface DesignUploadSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  design: Design | null;
  type?: "mockup" | "vector";
}

export function DesignUploadSheet({
  open,
  onOpenChange,
  design,
  type = "mockup",
}: DesignUploadSheetProps) {
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");

  const uploadRevisionMutation = useUploadRevision();
  const uploadVectorMutation = useUploadVector();

  const isPending =
    uploadRevisionMutation.isPending || uploadVectorMutation.isPending;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!design) return;
    if (!file) {
      toast.error("Silakan pilih berkas file yang ingin diunggah.");
      return;
    }

    if (type === "mockup") {
      uploadRevisionMutation.mutate(
        { id: design.id, file, notes },
        {
          onSuccess: () => {
            toast.success("Revisi mockup desain berhasil diunggah.");
            onOpenChange(false);
            setFile(null);
            setNotes("");
          },
          onError: (err) => {
            if (err instanceof ApiClientError) {
              toast.error(err.message || "Gagal mengunggah revisi mockup.");
            } else {
              toast.error("Terjadi kesalahan saat upload mockup.");
            }
          },
        },
      );
    } else {
      uploadVectorMutation.mutate(
        { id: design.id, file, notes },
        {
          onSuccess: () => {
            toast.success("File Vektor cetak berhasil diunggah.");
            onOpenChange(false);
            setFile(null);
            setNotes("");
          },
          onError: (err) => {
            if (err instanceof ApiClientError) {
              toast.error(err.message || "Gagal mengunggah file vektor.");
            } else {
              toast.error("Terjadi kesalahan saat upload file vektor.");
            }
          },
        },
      );
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0"
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full w-full">
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="flex items-center gap-2 text-base font-semibold">
              <UploadCloud className="size-5 text-primary" />
              {type === "mockup"
                ? "Unggah Revisi Mockup Desain"
                : "Unggah File Vektor Cetak (AI/CDR/EPS)"}
            </SheetTitle>
            <SheetDescription className="text-xs">
              {type === "mockup"
                ? `Unggah gambar pratinjau prasetel mockup (PNG/JPG) untuk pesanan ${design?.order?.orderNumber || ""}.`
                : `Unggah berkas vektor sablon asli (AI, CDR, EPS, PDF - Maks 25MB) untuk tim produksi.`}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="space-y-2">
              <Label className="text-xs font-semibold">Pilih Berkas File</Label>
              <Input
                type="file"
                accept={
                  type === "mockup"
                    ? "image/png, image/jpeg, image/webp"
                    : ".ai,.cdr,.eps,.pdf,.zip,.rar"
                }
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="rounded-xl text-xs cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold">
                Catatan Revisi (Opsional)
              </Label>
              <Textarea
                placeholder="Contoh: Perubahan warna sablon ke putih dan posisi logo digeser 2cm..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl text-xs min-h-20"
              />
            </div>
          </div>

          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending || !file}
              className="rounded-xl text-xs gap-2"
            >
              {isPending && <Loader2 className="size-4 animate-spin" />}
              <FileUp className="size-4" />
              Unggah Berkas
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
