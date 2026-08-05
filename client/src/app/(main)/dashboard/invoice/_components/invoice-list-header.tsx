"use client";

import Link from "next/link";
import { Plus, ReceiptText } from "lucide-react";

import { Button } from "@/components/ui/button";

interface InvoiceListHeaderProps {
  canCreate?: boolean;
}

export function InvoiceListHeader({ canCreate = true }: InvoiceListHeaderProps) {
  return (
    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10">
          <ReceiptText className="size-5 text-primary" />
        </div>
        <div>
          <h1 className="font-bold text-2xl leading-tight tracking-tight">
            Faktur & Keuangan
          </h1>
          <p className="text-muted-foreground text-xs">
            Kelola faktur, lacak pembayaran, dan pantau piutang konveksi secara real-time.
          </p>
        </div>
      </div>

      {canCreate && (
        <Button size="sm" asChild>
          <Link href="/dashboard/invoice/create">
            <Plus className="mr-1.5 size-4" /> Buat Faktur Baru
          </Link>
        </Button>
      )}
    </div>
  );
}
