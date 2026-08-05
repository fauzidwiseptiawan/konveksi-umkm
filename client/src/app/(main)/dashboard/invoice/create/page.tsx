"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Invoice } from "../_components/invoice";

export default function CreateInvoicePage() {
  return (
    <div className="flex flex-col gap-4 h-[calc(100vh-6.5rem)] overflow-hidden">
      {/* Page Header (Fixed) */}
      <div className="flex items-center gap-3 shrink-0">
        <Button variant="outline" size="icon" className="size-9 rounded-xl" asChild>
          <Link href="/dashboard/invoice">
            <ArrowLeft className="size-4" />
          </Link>
        </Button>
        <div>
          <h1 className="font-bold text-2xl leading-none tracking-tight">
            Buat Faktur Baru
          </h1>
          <p className="text-muted-foreground text-xs mt-1">
            Pilih pesanan terdaftar, atur tanggal jatuh tempo, dan periksa pratinjau lembar faktur.
          </p>
        </div>
      </div>

      {/* Main Grid Viewport (Fits 100% remaining height without page scrollbar) */}
      <div className="flex-1 min-h-0 w-full">
        <Invoice />
      </div>
    </div>
  );
}
