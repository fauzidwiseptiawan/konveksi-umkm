"use client";

import { useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Boxes, Loader2 } from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateRawMaterial, useUpdateRawMaterial } from "@/hooks/queries/use-raw-material-queries";
import { ApiClientError } from "@/services/api-client";
import type { RawMaterial } from "@/types/entities/raw-material.types";

const rawMaterialSchema = z.object({
  name: z.string().min(2, "Nama bahan baku minimal 2 karakter"),
  code: z.string().min(2, "Kode bahan baku minimal 2 karakter"),
  unit: z.string().min(1, "Satuan wajib diisi (misal: Roll, Meter, Kg, Pcs)"),
  stock: z.number().min(0, "Stok tidak boleh negatif"),
  minStock: z.number().min(0, "Stok minimum tidak boleh negatif"),
  description: z.string().optional(),
});

type RawMaterialFormData = z.infer<typeof rawMaterialSchema>;

interface RawMaterialDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rawMaterial?: RawMaterial | null;
}

export function RawMaterialDialog({ open, onOpenChange, rawMaterial }: RawMaterialDialogProps) {
  const isEditing = Boolean(rawMaterial);
  const createMutation = useCreateRawMaterial();
  const updateMutation = useUpdateRawMaterial();

  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm<RawMaterialFormData>({
    resolver: zodResolver(rawMaterialSchema),
    defaultValues: {
      name: "",
      code: "",
      unit: "Meter",
      stock: 0,
      minStock: 10,
      description: "",
    },
  });

  useEffect(() => {
    if (rawMaterial) {
      form.reset({
        name: rawMaterial.name,
        code: rawMaterial.code,
        unit: rawMaterial.unit,
        stock: Number(rawMaterial.stock),
        minStock: Number(rawMaterial.minStock),
        description: rawMaterial.description ?? "",
      });
    } else {
      form.reset({
        name: "",
        code: "",
        unit: "Meter",
        stock: 0,
        minStock: 10,
        description: "",
      });
    }
  }, [rawMaterial, form]);

  const onSubmit = (data: RawMaterialFormData) => {
    if (isEditing && rawMaterial) {
      updateMutation.mutate(
        { id: rawMaterial.id, data },
        {
          onSuccess: () => {
            toast.success("Bahan baku berhasil diperbarui.");
            onOpenChange(false);
          },
          onError: (err) => {
            if (err instanceof ApiClientError && err.statusCode === 409) {
              toast.error(`Kode '${data.code}' sudah digunakan bahan lain.`);
            } else {
              toast.error(err.message || "Gagal memperbarui bahan baku.");
            }
          },
        },
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          toast.success("Bahan baku baru berhasil ditambahkan.");
          onOpenChange(false);
        },
        onError: (err) => {
          if (err instanceof ApiClientError && err.statusCode === 409) {
            toast.error(`Kode '${data.code}' sudah terdaftar.`);
          } else {
            toast.error(err.message || "Gagal menambahkan bahan baku.");
          }
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-bold text-xl">
            <Boxes className="size-5 text-primary" />
            {isEditing ? "Edit Data Bahan Baku" : "Tambah Bahan Baku Baru"}
          </DialogTitle>
          <DialogDescription>
            Tentukan jenis kain, benang, atau kancing beserta kode stok dan batas minimum.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-2">
          <FieldGroup className="gap-3">
            <Controller
              control={form.control}
              name="name"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="mat-name" className="font-semibold text-xs">
                    Nama Bahan Baku
                  </FieldLabel>
                  <Input {...field} id="mat-name" placeholder="Contoh: Kain Cotton Combed 30s Hitam" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <div className="grid grid-cols-2 gap-3">
              <Controller
                control={form.control}
                name="code"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="mat-code" className="font-semibold text-xs">
                      Kode Unik Bahan
                    </FieldLabel>
                    <Input
                      {...field}
                      id="mat-code"
                      placeholder="Contoh: KAIN-CC30S-BLK"
                      className="font-mono text-xs"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="unit"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="mat-unit" className="font-semibold text-xs">
                      Satuan Ukur
                    </FieldLabel>
                    <Input {...field} id="mat-unit" placeholder="Meter, Roll, Kg, Pcs" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Controller
                control={form.control}
                name="stock"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="mat-stock" className="font-semibold text-xs">
                      Stok Awal
                    </FieldLabel>
                    <Input
                      {...field}
                      id="mat-stock"
                      type="number"
                      placeholder="100"
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="minStock"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="mat-minstock" className="font-semibold text-xs">
                      Batas Min. Stok (Warning)
                    </FieldLabel>
                    <Input
                      {...field}
                      id="mat-minstock"
                      type="number"
                      placeholder="10"
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <Controller
              control={form.control}
              name="description"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="mat-desc" className="font-semibold text-xs">
                    Deskripsi Bahan
                  </FieldLabel>
                  <Input {...field} id="mat-desc" placeholder="Kain combed hitam gramasi 150gsm" />
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending} className="rounded-xl">
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? "Simpan Perubahan" : "Tambah Bahan"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
