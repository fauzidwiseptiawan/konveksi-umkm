"use client";

import { CheckCircle2, Package } from "lucide-react";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { Product } from "@/types/entities/product.types";

import { ProductActions } from "./product-actions";

interface ProductGridCardProps {
  product: Product;
  canUpdate?: boolean;
  canDelete?: boolean;
  onEdit?: (product: Product) => void;
  onDelete?: (product: Product) => void;
  formatRupiah: (amount: number) => string;
}

export function ProductGridCard({
  product,
  canUpdate,
  canDelete,
  onEdit,
  onDelete,
  formatRupiah,
}: ProductGridCardProps) {
  return (
    <Card className="group relative overflow-hidden shadow-none rounded-2xl border border-border/50 bg-card transition-all duration-300 hover:border-primary/40 hover:shadow-md">
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-primary/10 text-primary">
            <Package className="size-5" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
              {product.name}
            </span>
            <code className="font-mono text-[11px] text-muted-foreground/80">
              SKU: {product.sku}
            </code>
          </div>
        </div>

        <ProductActions
          product={product}
          canUpdate={canUpdate}
          canDelete={canDelete}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="line-clamp-2 text-muted-foreground text-xs leading-relaxed min-h-9">
          {product.description || "Tidak ada deskripsi rinci untuk produk ini."}
        </p>

        <div className="flex items-center justify-between border-t border-border/30 pt-3">
          <div className="flex flex-col">
            <span className="text-[10px] text-muted-foreground">
              Harga per {product.unit}
            </span>
            <span className="font-bold text-base text-emerald-600 dark:text-emerald-400">
              {formatRupiah(Number(product.price))}
            </span>
          </div>

          {product.status === "ACTIVE" ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
              <CheckCircle2 className="size-3" /> Aktif
            </span>
          ) : (
            <span className="inline-flex items-center rounded-full bg-muted px-2.5 py-0.5 text-[11px] font-medium text-muted-foreground border border-border/30">
              Nonaktif
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
