"use client";

import { useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Boxes, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useAdjustRawMaterialStock } from "@/hooks/queries/use-raw-material-queries";
import type { RawMaterial } from "@/types/entities/raw-material.types";

const adjustSchema = z.object({
  delta: z.number().refine((val) => val !== 0, { message: "Jumlah penyesuaian (delta) tidak boleh 0" }),
  note: z.string().min(3, "Catatan penyesuaian minimal 3 karakter"),
});

type AdjustFormData = z.infer<typeof adjustSchema>;

interface StockAdjustSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rawMaterial: RawMaterial | null;
}

export function StockAdjustSheet({ open, onOpenChange, rawMaterial }: StockAdjustSheetProps) {
  const adjustMutation = useAdjustRawMaterialStock();

  const form = useForm<AdjustFormData>({
    resolver: zodResolver(adjustSchema),
    defaultValues: {
      delta: 0,
      note: "",
    },
  });

  useEffect(() => {
    form.reset({
      delta: 0,
      note: "",
    });
  }, [open, form]);

  const onSubmit = (data: AdjustFormData) => {
    if (!rawMaterial) return;

    adjustMutation.mutate(
      { id: rawMaterial.id, data },
      {
        onSuccess: () => {
          toast.success(`Stok '${rawMaterial.name}' berhasil diperbarui.`);
          onOpenChange(false);
        },
        onError: (err) => {
          toast.error(err.message || "Gagal menyesuaikan stok bahan baku.");
        },
      },
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full w-full">
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="flex items-center gap-2 font-bold text-xl">
              <Boxes className="size-5 text-primary" />
              Penyesuaian Stok Bahan Baku
            </SheetTitle>
            <SheetDescription>
              Masukkan jumlah penyesuaian stok (positif untuk masuk, negatif untuk keluar) dan alasannya.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {rawMaterial && (
              <div className="rounded-xl border border-border/40 bg-muted/30 p-3 text-xs space-y-1">
                <div className="flex justify-between font-semibold text-foreground">
                  <span>
                    {rawMaterial.name} ({rawMaterial.code})
                  </span>
                  <span>
                    Stok Saat Ini: {rawMaterial.stock} {rawMaterial.unit}
                  </span>
                </div>
                <p className="text-muted-foreground text-[11px]">
                  Batas Stok Menipis: {rawMaterial.minStock} {rawMaterial.unit}
                </p>
              </div>
            )}

            <FieldGroup className="gap-3">
              <Controller
                control={form.control}
                name="delta"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="adjust-delta" className="font-semibold text-xs">
                      Jumlah Delta Penyesuaian (+ / -)
                    </FieldLabel>
                    <Input
                      {...field}
                      id="adjust-delta"
                      type="number"
                      placeholder="Contoh: +50 (masuk) atau -10 (rusak/keluar)"
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="note"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="adjust-note" className="font-semibold text-xs">
                      Alasan / Catatan Penyesuaian
                    </FieldLabel>
                    <Input {...field} id="adjust-note" placeholder="Contoh: Penerimaan bahan dari Supplier Toko Kain" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </FieldGroup>
          </div>

          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={adjustMutation.isPending} className="rounded-xl">
              {adjustMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Simpan Stok
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
