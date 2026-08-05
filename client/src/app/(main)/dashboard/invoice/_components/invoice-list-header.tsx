"use client";

import Link from "next/link";
import { Info, Plus, ReceiptText } from "lucide-react";

import { Button } from "@/components/ui/button";

interface InvoiceListHeaderProps {
  canCreate?: boolean;
}

export function InvoiceListHeader({ canCreate = true }: InvoiceListHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Title & Primary Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary shadow-2xs">
            <ReceiptText className="size-6" />
          </div>
          <div>
            <h1 className="font-extrabold text-2xl tracking-tight text-foreground">
              Faktur &amp; Keuangan Konveksi
            </h1>
            <p className="text-muted-foreground text-xs font-medium">
              Kelola faktur komersial, lacak termin Uang Muka (DP 50%), dan cetak SPK lembar kerja produksi.
            </p>
          </div>
        </div>

        {canCreate && (
          <Button size="sm" asChild className="h-9 rounded-xl text-xs font-semibold gap-1.5 shadow-xs shrink-0">
            <Link href="/dashboard/invoice/create">
              <Plus className="size-4" /> Buat Faktur Baru
            </Link>
          </Button>
        )}
      </div>

      {/* Info Callout Guide Banner */}
      <div className="flex flex-col gap-3 rounded-2xl border border-primary/20 bg-linear-to-r from-primary/10 via-primary/5 to-transparent p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-background text-primary shadow-2xs">
            <Info className="size-5" />
          </div>
          <div>
            <h3 className="font-semibold text-foreground text-sm">
              Panduan Multi-Template Faktur &amp; SPK Produksi
            </h3>
            <p className="text-muted-foreground text-xs leading-relaxed">
              Klik nomor faktur pada tabel untuk membuka halaman detail lengkap. Gunakan tab <strong className="text-foreground">Standard</strong> untuk penagihan umum, <strong className="text-foreground">Pembayaran DP</strong> untuk termin pelunasan, atau <strong className="text-foreground">Produksi</strong> untuk cetak spesifikasi sablon &amp; mockup pabrik.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
