"use client";

import { Boxes, Info, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

interface RawMaterialHeaderProps {
  canCreate?: boolean;
  onCreate?: () => void;
}

export function RawMaterialHeader({
  canCreate,
  onCreate,
}: RawMaterialHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Title & Top Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-2xl text-foreground tracking-tight flex items-center gap-2">
            <Boxes className="size-6 text-primary" />
            Inventaris Bahan Baku Konveksi
          </h1>
          <p className="text-muted-foreground text-sm">
            Kelola persediaan kain, benang, kancing, zipper, dan aksesoris konveksi beserta peringatan stok minimum.
          </p>
        </div>
        {canCreate && onCreate && (
          <Button
            onClick={onCreate}
            className="gap-2 self-start sm:self-auto rounded-xl shadow-xs"
          >
            <Plus className="size-4" />
            Tambah Bahan Baku
          </Button>
        )}
      </div>

      {/* Info Callout Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-linear-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-background text-primary shadow-2xs">
            <Info className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">
              Panduan Manajemen Stok Bahan Baku
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Bahan baku akan terpotong secara otomatis saat Perintah Kerja (SPK) diproses oleh bagian produksi. Pastikan memperbarui batas stok minimum.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
