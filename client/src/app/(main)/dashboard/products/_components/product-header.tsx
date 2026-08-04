"use client";

import { Info, Package, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

interface ProductHeaderProps {
  canCreate?: boolean;
  onCreate?: () => void;
}

export function ProductHeader({ canCreate, onCreate }: ProductHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Title & Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-bold text-2xl text-foreground tracking-tight flex items-center gap-2">
            <Package className="size-6 text-primary" />
            Katalog Produk Konveksi
          </h1>
          <p className="text-muted-foreground text-sm">
            Kelola daftar produk pakaian, harga per satuan, SKU unik, dan status pemesanan.
          </p>
        </div>
        {canCreate && onCreate && (
          <Button
            onClick={onCreate}
            className="gap-2 self-start sm:self-auto rounded-xl shadow-xs"
          >
            <Plus className="size-4" />
            Tambah Produk
          </Button>
        )}
      </div>

      {/* Guide Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-linear-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-background text-primary shadow-2xs">
            <Info className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">
              Panduan Katalog & Harga Konveksi
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Produk yang terdaftar di sini dapat langsung dipilih saat membuat Order Pesanan baru dan Faktur Tagihan Pelanggan.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
