"use client";

import { AlertTriangle, Boxes, CheckCircle2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import type { RawMaterial } from "@/types/entities/raw-material.types";

import { RawMaterialActions } from "./raw-material-actions";

interface RawMaterialGridCardProps {
  material: RawMaterial;
  canUpdate?: boolean;
  canDelete?: boolean;
  canAdjust?: boolean;
  onEdit?: (mat: RawMaterial) => void;
  onDelete?: (mat: RawMaterial) => void;
  onAdjustStock?: (mat: RawMaterial) => void;
}

export function RawMaterialGridCard({
  material,
  canUpdate,
  canDelete,
  canAdjust,
  onEdit,
  onDelete,
  onAdjustStock,
}: RawMaterialGridCardProps) {
  const isLowStock = material.stock <= material.minStock;

  return (
    <Card
      className={`group relative overflow-hidden shadow-none rounded-2xl border transition-all duration-300 hover:border-primary/40 hover:shadow-md ${
        isLowStock
          ? "border-amber-500/40 bg-amber-500/5"
          : "border-border/50 bg-card"
      }`}
    >
      <CardHeader className="flex flex-row items-start justify-between pb-3">
        <div className="flex items-center gap-3">
          <div
            className={`grid size-10 place-items-center rounded-xl transition-transform duration-300 group-hover:scale-105 ${
              isLowStock
                ? "bg-amber-500/15 text-amber-600"
                : "bg-primary/10 text-primary"
            }`}
          >
            <Boxes className="size-5" />
          </div>
          <div className="flex flex-col gap-0.5">
            <span className="font-semibold text-base text-foreground group-hover:text-primary transition-colors">
              {material.name}
            </span>
            <code className="font-mono text-[11px] text-muted-foreground/80">
              {material.code}
            </code>
          </div>
        </div>

        <RawMaterialActions
          material={material}
          canUpdate={canUpdate}
          canDelete={canDelete}
          canAdjust={canAdjust}
          onEdit={onEdit}
          onDelete={onDelete}
          onAdjustStock={onAdjustStock}
        />
      </CardHeader>

      <CardContent className="space-y-4">
        <p className="line-clamp-2 text-muted-foreground text-xs leading-relaxed min-h-9">
          {material.description || "Tidak ada rincian keterangan bahan baku ini."}
        </p>

        <div className="flex items-center justify-between border-t border-border/30 pt-3">
          <div className="flex flex-col">
            <span className="text-[10px] text-muted-foreground">Sisa Stok</span>
            <div className="flex items-baseline gap-1">
              <span
                className={`font-bold text-lg ${
                  isLowStock
                    ? "text-amber-600 dark:text-amber-400"
                    : "text-foreground"
                }`}
              >
                {material.stock}
              </span>
              <span className="text-muted-foreground text-xs">{material.unit}</span>
            </div>
          </div>

          {isLowStock ? (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[11px]"
            >
              <AlertTriangle className="size-3" />
              Stok Kritis ({material.minStock} min)
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className="gap-1 rounded-full border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[11px]"
            >
              <CheckCircle2 className="size-3" />
              Aman ({material.minStock} min)
            </Badge>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
