"use client";

import { useEffect, useMemo, useState } from "react";

import { ArrowUpDown, Loader2 } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { type ComboboxOption, ComboboxSelect } from "@/components/ui/combobox-select";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useRawMaterials } from "@/hooks/queries/use-raw-material-queries";
import { useCreateStockMovement } from "@/hooks/queries/use-stock-movement-queries";
import { ApiClientError } from "@/services/api-client";
import type { RawMaterial } from "@/types/entities/raw-material.types";
import type { StockMovementType } from "@/types/entities/stock-movement.types";

interface StockMovementSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const TYPE_OPTIONS: ComboboxOption[] = [
  {
    value: "IN",
    label: "IN - Stok Masuk (Pembelian Supplier / Retur)",
    sublabel: "Menambah persediaan stok bahan baku di gudang",
  },
  {
    value: "OUT",
    label: "OUT - Keluar ke Produksi Pabrik",
    sublabel: "Pengambilan bahan untuk potong, sablon, & jahit order",
  },
  {
    value: "WASTE",
    label: "WASTE - Afval / Kain Rijek & Cacat",
    sublabel: "Pencatatan sisa afval atau bahan rusak produksi",
  },
];

export function StockMovementSheet({ open, onOpenChange }: StockMovementSheetProps) {
  const { data: rawMaterialsData, isLoading: isLoadingMaterials } = useRawMaterials({
    page: 1,
    limit: 100,
  });
  const createMutation = useCreateStockMovement();

  const [rawMaterialId, setRawMaterialId] = useState("");
  const [type, setType] = useState<StockMovementType>("IN");
  const [quantity, setQuantity] = useState<string>("");
  const [notes, setNotes] = useState("");
  const [movedAt, setMovedAt] = useState("");

  // Robustly extract raw materials list from API response
  const rawData = rawMaterialsData as unknown as {
    data?: RawMaterial[];
  };
  const rawMaterials: RawMaterial[] = Array.isArray(rawData?.data)
    ? rawData.data
    : Array.isArray(rawData)
      ? (rawData as unknown as RawMaterial[])
      : [];

  const selectedMaterial = rawMaterials.find((m) => m.id === rawMaterialId);

  // Map rawMaterials into ComboboxOptions format
  const materialOptions: ComboboxOption[] = useMemo(() => {
    return rawMaterials.map((m) => ({
      value: m.id,
      label: m.name,
      sublabel: `Kode: ${m.code || "-"} • Stok: ${m.stock} ${m.unit}`,
      searchValue: `${m.name} ${m.code || ""} ${m.unit}`,
    }));
  }, [rawMaterials]);

  useEffect(() => {
    if (!open) {
      setRawMaterialId("");
      setType("IN");
      setQuantity("");
      setNotes("");
      setMovedAt("");
    } else {
      const now = new Date();
      const localISO = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 16);
      setMovedAt(localISO);
    }
  }, [open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!rawMaterialId) {
      toast.error("Silakan pilih bahan baku terlebih dahulu.");
      return;
    }

    const qtyNum = parseFloat(quantity);
    if (isNaN(qtyNum) || qtyNum <= 0) {
      toast.error("Jumlah mutasi stok harus berupa angka positif lebih dari 0.");
      return;
    }

    if (selectedMaterial && (type === "OUT" || type === "WASTE")) {
      if (qtyNum > selectedMaterial.stock) {
        toast.error(
          `Stok bahan baku tidak mencukupi! Stok saat ini: ${selectedMaterial.stock} ${selectedMaterial.unit}.`,
        );
        return;
      }
    }

    createMutation.mutate(
      {
        rawMaterialId,
        type,
        quantity: qtyNum,
        notes: notes.trim() || undefined,
        movedAt: movedAt ? new Date(movedAt).toISOString() : undefined,
      },
      {
        onSuccess: () => {
          toast.success("Pergerakan mutasi stok berhasil dicatat!");
          onOpenChange(false);
        },
        onError: (err) => {
          if (err instanceof ApiClientError) {
            toast.error(err.message || "Gagal mencatat mutasi stok.");
          } else {
            toast.error("Terjadi kesalahan sistem saat mencatat mutasi stok.");
          }
        },
      },
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0">
        <form onSubmit={handleSubmit} className="flex flex-col h-full w-full">
          {/* ZONA 1: FIXED HEADER */}
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="flex items-center gap-2 text-foreground text-lg font-bold">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <ArrowUpDown className="size-4" />
              </div>
              Catat Mutasi Stok Bahan
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Isi formulir pencatatan mutasi bahan baku (Stok Masuk, Out Produksi, atau Afval).
            </SheetDescription>
          </SheetHeader>

          {/* ZONA 2: SCROLLABLE BODY */}
          <div className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
            {/* 1. Pilih Bahan Baku via ComboboxSelect */}
            <div className="space-y-1.5">
              <Label htmlFor="rawMaterialId" className="font-semibold">
                Pilih Bahan Baku <span className="text-rose-500">*</span>
              </Label>
              <ComboboxSelect
                options={materialOptions}
                value={rawMaterialId}
                onValueChange={setRawMaterialId}
                placeholder={isLoadingMaterials ? "Memuat bahan baku..." : "Pilih / cari bahan baku..."}
                searchPlaceholder="Ketik nama atau kode bahan..."
                emptyText="Bahan baku tidak ditemukan."
                triggerClassName="h-10 rounded-xl text-xs"
              />
              {selectedMaterial && (
                <p className="text-[11px] text-muted-foreground bg-muted/40 p-2.5 rounded-xl mt-1.5 border">
                  Stok Saat Ini:{" "}
                  <span className="font-bold text-foreground">
                    {selectedMaterial.stock} {selectedMaterial.unit}
                  </span>{" "}
                  | Min Stok: {selectedMaterial.minStock} {selectedMaterial.unit}
                </p>
              )}
            </div>

            {/* 2. Tipe Mutasi via ComboboxSelect */}
            <div className="space-y-1.5">
              <Label htmlFor="type" className="font-semibold">
                Tipe Pergerakan Mutasi <span className="text-rose-500">*</span>
              </Label>
              <ComboboxSelect
                options={TYPE_OPTIONS}
                value={type}
                onValueChange={(val) => setType(val as StockMovementType)}
                placeholder="Pilih tipe pergerakan..."
                searchPlaceholder="Cari tipe mutasi..."
                triggerClassName="h-10 rounded-xl text-xs font-semibold"
              />
            </div>

            {/* 3. Jumlah (Quantity) */}
            <div className="space-y-1.5">
              <Label htmlFor="quantity" className="font-semibold">
                Jumlah ({selectedMaterial?.unit || "Unit"}) <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="quantity"
                type="number"
                step="any"
                min="0.01"
                placeholder="Contoh: 25.5"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="rounded-xl text-xs font-mono h-10"
              />
            </div>

            {/* 4. Waktu Mutasi (movedAt) */}
            <div className="space-y-1.5">
              <Label htmlFor="movedAt" className="font-semibold">
                Waktu / Tanggal Mutasi
              </Label>
              <DatePicker
                id="movedAt"
                mode="datetime"
                value={movedAt}
                onChange={(val) => setMovedAt(val)}
                className="rounded-xl text-xs h-10"
              />
            </div>

            {/* 5. Catatan / Keterangan */}
            <div className="space-y-1.5">
              <Label htmlFor="notes" className="font-semibold">
                Catatan Keterangan
              </Label>
              <Textarea
                id="notes"
                placeholder="Contoh: Pengambilan 10 meter kain untuk pengerjaan Sablon SP-102."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="min-h-22.5 rounded-xl text-xs"
              />
            </div>
          </div>

          {/* ZONA 3: FIXED FOOTER */}
          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="rounded-xl text-xs">
              Batal
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending}
              className="rounded-xl text-xs font-semibold gap-2"
            >
              {createMutation.isPending && <Loader2 className="size-3.5 animate-spin" />}
              Simpan Mutasi Stok
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
