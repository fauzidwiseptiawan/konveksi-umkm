"use client";

import { useEffect } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Package } from "lucide-react";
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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useCreateProduct, useUpdateProduct } from "@/hooks/queries/use-product-queries";
import { ApiClientError } from "@/services/api-client";
import type { Product } from "@/types/entities/product.types";

const productSchema = z.object({
  name: z.string().min(2, "Nama produk minimal 2 karakter"),
  sku: z.string().min(2, "SKU minimal 2 karakter"),
  price: z.number().min(1, "Harga harus lebih besar dari 0"),
  unit: z.string().min(1, "Satuan wajib diisi (misal: Pcs, Lusin)"),
  description: z.string().optional(),
  status: z.enum(["ACTIVE", "INACTIVE"]),
});

type ProductFormData = z.infer<typeof productSchema>;

interface ProductSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  product?: Product | null;
}

export function ProductSheet({ open, onOpenChange, product }: ProductSheetProps) {
  const isEditing = Boolean(product);
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();

  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: "",
      sku: "",
      price: 100000,
      unit: "Pcs",
      description: "",
      status: "ACTIVE",
    },
  });

  useEffect(() => {
    if (product) {
      form.reset({
        name: product.name,
        sku: product.sku,
        price: Number(product.price),
        unit: product.unit,
        description: product.description ?? "",
        status: product.status,
      });
    } else {
      form.reset({
        name: "",
        sku: "",
        price: 100000,
        unit: "Pcs",
        description: "",
        status: "ACTIVE",
      });
    }
  }, [product, form]);

  const onSubmit = (data: ProductFormData) => {
    if (isEditing && product) {
      updateMutation.mutate(
        { id: product.id, data },
        {
          onSuccess: () => {
            toast.success("Produk berhasil diperbarui.");
            onOpenChange(false);
          },
          onError: (error) => {
            if (error instanceof ApiClientError && error.statusCode === 409) {
              toast.error(`SKU '${data.sku}' sudah digunakan produk lain.`);
            } else {
              toast.error(error.message || "Gagal mengupdate produk.");
            }
          },
        },
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: () => {
          toast.success("Produk baru berhasil ditambahkan.");
          onOpenChange(false);
        },
        onError: (error) => {
          if (error instanceof ApiClientError && error.statusCode === 409) {
            toast.error(`SKU '${data.sku}' sudah terdaftar.`);
          } else {
            toast.error(error.message || "Gagal menambahkan produk.");
          }
        },
      });
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col h-full w-full">
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="flex items-center gap-2 font-bold text-xl">
              <Package className="size-5 text-primary" />
              {isEditing ? "Edit Data Produk" : "Tambah Produk Baru"}
            </SheetTitle>
            <SheetDescription>
              Isi rincian produk katalog konveksi, harga per satuan, dan SKU unik di bawah ini.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <FieldGroup className="gap-3">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="product-name" className="font-semibold text-xs">
                      Nama Produk
                    </FieldLabel>
                    <Input {...field} id="product-name" placeholder="Contoh: Kaos Polos Cotton Combed 30s" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <Controller
                  control={form.control}
                  name="sku"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-sku" className="font-semibold text-xs">
                        Kode SKU (Unik)
                      </FieldLabel>
                      <Input {...field} id="product-sku" placeholder="Contoh: KPS-CC30S" className="font-mono text-xs" />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="unit"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-unit" className="font-semibold text-xs">
                        Satuan Pemesanan
                      </FieldLabel>
                      <Input {...field} id="product-unit" placeholder="Pcs, Lusin, Stel" />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Controller
                  control={form.control}
                  name="price"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="product-price" className="font-semibold text-xs">
                        Harga Satuan (Rp)
                      </FieldLabel>
                      <Input
                        {...field}
                        id="product-price"
                        type="number"
                        placeholder="75000"
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="status"
                  render={({ field }) => (
                    <Field>
                      <FieldLabel htmlFor="product-status" className="font-semibold text-xs">
                        Status Katalog
                      </FieldLabel>
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="product-status">
                          <SelectValue placeholder="Pilih status" />
                        </SelectTrigger>
                        <SelectContent className="rounded-xl">
                          <SelectItem value="ACTIVE">Aktif (Siap Dipesan)</SelectItem>
                          <SelectItem value="INACTIVE">Nonaktif</SelectItem>
                        </SelectContent>
                      </Select>
                    </Field>
                  )}
                />
              </div>

              <Controller
                control={form.control}
                name="description"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="product-desc" className="font-semibold text-xs">
                      Deskripsi Detail
                    </FieldLabel>
                    <Input {...field} id="product-desc" placeholder="Bahan combed 30s adem, lembut, jahitan rantai" />
                  </Field>
                )}
              />
            </FieldGroup>
          </div>

          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending} className="rounded-xl">
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? "Simpan Perubahan" : "Tambah Produk"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
