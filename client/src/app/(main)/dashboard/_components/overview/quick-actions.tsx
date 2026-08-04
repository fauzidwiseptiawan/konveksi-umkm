import Link from "next/link";

import { Boxes, ImageIcon, Package, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function QuickActions() {
  return (
    <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4 shadow-none">
      <span className="font-medium text-sm text-foreground">Aksi Cepat:</span>
      <Button asChild size="sm" variant="outline" className="gap-1.5">
        <Link href="/dashboard/products">
          <Package className="size-3.5" />
          Katalog Produk
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline" className="gap-1.5">
        <Link href="/dashboard/raw-materials">
          <Boxes className="size-3.5" />
          Bahan Baku
        </Link>
      </Button>
      <Button asChild size="sm" variant="outline" className="gap-1.5">
        <Link href="/dashboard/designs">
          <ImageIcon className="size-3.5" />
          Upload Desain
        </Link>
      </Button>
      <Button asChild size="sm" variant="default" className="gap-1.5 ml-auto">
        <Link href="/dashboard/orders">
          <Plus className="size-3.5" />
          Pesanan Baru
        </Link>
      </Button>
    </div>
  );
}
