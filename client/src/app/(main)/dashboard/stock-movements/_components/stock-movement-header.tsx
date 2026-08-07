import { ArrowDownLeft, ArrowUpRight, ArrowUpDown, Boxes, Info, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { StockMovement } from "@/types/entities/stock-movement.types";

interface StockMovementHeaderProps {
  onRecordMovement: () => void;
  items?: StockMovement[];
  canCreate?: boolean;
}

export function StockMovementHeader({
  onRecordMovement,
  items = [],
  canCreate = true,
}: StockMovementHeaderProps) {
  const countIn = items.filter((i) => i.type === "IN").length;
  const countOut = items.filter((i) => i.type === "OUT").length;
  const countWaste = items.filter((i) => i.type === "WASTE").length;
  const totalCount = items.length;

  return (
    <div className="space-y-4">
      {/* Title & Action */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ArrowUpDown className="size-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-foreground sm:text-2xl">
                Mutasi & Histori Stok
              </h1>
              <p className="text-xs text-muted-foreground sm:text-sm">
                Tracking pencatatan pergerakan bahan baku (Stok Masuk, Keluar Produksi, & Afval/Waste).
              </p>
            </div>
          </div>
        </div>

        {canCreate && (
          <Button
            onClick={onRecordMovement}
            className="rounded-xl font-semibold shadow-sm gap-2 shrink-0"
          >
            <Plus className="size-4" />
            Catat Mutasi Stok
          </Button>
        )}
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="rounded-2xl border bg-card/60 shadow-xs p-3.5">
          <CardContent className="p-0 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Stok Masuk (IN)</p>
              <h3 className="text-lg font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {countIn} <span className="text-xs font-normal text-muted-foreground">Catatan</span>
              </h3>
            </div>
            <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
              <ArrowDownLeft className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card/60 shadow-xs p-3.5">
          <CardContent className="p-0 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Keluar Produksi (OUT)</p>
              <h3 className="text-lg font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                {countOut} <span className="text-xs font-normal text-muted-foreground">Catatan</span>
              </h3>
            </div>
            <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-600">
              <ArrowUpRight className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card/60 shadow-xs p-3.5">
          <CardContent className="p-0 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Afval / Waste</p>
              <h3 className="text-lg font-bold text-rose-600 dark:text-rose-400 mt-0.5">
                {countWaste} <span className="text-xs font-normal text-muted-foreground">Catatan</span>
              </h3>
            </div>
            <div className="flex size-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-600">
              <Trash2 className="size-4" />
            </div>
          </CardContent>
        </Card>

        <Card className="rounded-2xl border bg-card/60 shadow-xs p-3.5">
          <CardContent className="p-0 flex items-center justify-between">
            <div>
              <p className="text-[11px] font-medium text-muted-foreground">Total Pergerakan</p>
              <h3 className="text-lg font-bold text-foreground mt-0.5">
                {totalCount} <span className="text-xs font-normal text-muted-foreground">Item</span>
              </h3>
            </div>
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Boxes className="size-4" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Callout Banner */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-50/50 dark:bg-blue-950/20 p-3.5 text-xs text-blue-900 dark:text-blue-300 flex items-start gap-3">
        <Info className="size-4 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
        <div className="leading-relaxed">
          <span className="font-bold">Panduan Sistem Mutasi: </span>
          Pergerakan stok tipe <span className="font-semibold text-emerald-700 dark:text-emerald-400">IN (Masuk)</span> akan menambah persediaan kain/aksesoris, sedangkan <span className="font-semibold text-amber-700 dark:text-amber-400 font-mono">OUT (Keluar)</span> dan <span className="font-semibold text-rose-700 dark:text-rose-400 font-mono">WASTE (Afval)</span> secara otomatis menguras stok bahan baku real-time.
        </div>
      </div>
    </div>
  );
}
