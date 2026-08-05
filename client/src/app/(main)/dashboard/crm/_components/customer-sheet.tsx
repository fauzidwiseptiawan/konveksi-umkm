"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserCheck, Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  useCreateCustomer,
  useUpdateCustomer,
} from "@/hooks/queries/use-customer-queries";
import type { Customer } from "@/types/entities/customer.types";

const customerSchema = z.object({
  name: z.string().min(1, "Nama pelanggan wajib diisi").max(150),
  phone: z.string().min(5, "Nomor telepon minimal 5 karakter").max(20),
  email: z.string().email("Format email tidak valid").optional().or(z.literal("")),
  address: z.string().max(1000).optional().or(z.literal("")),
  npwp: z.string().max(30).optional().or(z.literal("")),
  notes: z.string().max(2000).optional().or(z.literal("")),
});

type CustomerFormData = z.infer<typeof customerSchema>;

interface CustomerSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer?: Customer | null;
}

export function CustomerSheet({ open, onOpenChange, customer }: CustomerSheetProps) {
  const isEditing = Boolean(customer);
  const createMutation = useCreateCustomer();
  const updateMutation = useUpdateCustomer();

  const isPending = createMutation.isPending || updateMutation.isPending;

  const form = useForm<CustomerFormData>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: "",
      phone: "",
      email: "",
      address: "",
      npwp: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (customer) {
      form.reset({
        name: customer.name ?? "",
        phone: customer.phone ?? "",
        email: customer.email ?? "",
        address: customer.address ?? "",
        npwp: customer.npwp ?? "",
        notes: customer.notes ?? "",
      });
    } else {
      form.reset({
        name: "",
        phone: "",
        email: "",
        address: "",
        npwp: "",
        notes: "",
      });
    }
  }, [customer, form, open]);

  const onSubmit = (data: CustomerFormData) => {
    const payload = {
      name: data.name,
      phone: data.phone,
      email: data.email || undefined,
      address: data.address || undefined,
      npwp: data.npwp || undefined,
      notes: data.notes || undefined,
    };

    if (isEditing && customer) {
      updateMutation.mutate(
        { id: customer.id, data: payload },
        {
          onSuccess: () => {
            toast.success("Data pelanggan berhasil diperbarui.");
            onOpenChange(false);
          },
          onError: (err: any) => {
            toast.error(err.message || "Gagal memperbarui data pelanggan.");
          },
        }
      );
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success("Pelanggan baru berhasil ditambahkan.");
          onOpenChange(false);
        },
        onError: (err: any) => {
          toast.error(err.message || "Gagal menambahkan pelanggan.");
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
              <UserCheck className="size-5 text-primary" />
              {isEditing ? "Edit Data Pelanggan" : "Tambah Pelanggan Baru"}
            </SheetTitle>
            <SheetDescription>
              {isEditing
                ? "Perbarui kontak, alamat, NPWP, dan catatan khusus pelanggan."
                : "Masukkan identitas pelanggan baru untuk pencatatan pesanan konveksi."}
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <FieldGroup className="gap-3">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="cust-name" className="font-semibold text-xs">
                      Nama Pelanggan / Perusahaan *
                    </FieldLabel>
                    <Input {...field} id="cust-name" placeholder="Contoh: PT Garment Jaya" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <div className="grid grid-cols-2 gap-3">
                <Controller
                  control={form.control}
                  name="phone"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="cust-phone" className="font-semibold text-xs">
                        No. Telepon / WhatsApp *
                      </FieldLabel>
                      <Input {...field} id="cust-phone" placeholder="081234567890" />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="email"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="cust-email" className="font-semibold text-xs">
                        Email
                      </FieldLabel>
                      <Input {...field} id="cust-email" placeholder="pelanggan@email.com" />
                      {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                    </Field>
                  )}
                />
              </div>

              <Controller
                control={form.control}
                name="npwp"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="cust-npwp" className="font-semibold text-xs">
                      Nomor NPWP
                    </FieldLabel>
                    <Input {...field} id="cust-npwp" placeholder="00.000.000.0-000.000 (opsional)" className="font-mono text-xs" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="address"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="cust-address" className="font-semibold text-xs">
                      Alamat Lengkap
                    </FieldLabel>
                    <Textarea {...field} id="cust-address" rows={2} placeholder="Alamat kantor / tempat pengiriman..." />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <Field>
                    <FieldLabel htmlFor="cust-notes" className="font-semibold text-xs">
                      Catatan Khusus
                    </FieldLabel>
                    <Textarea {...field} id="cust-notes" rows={2} placeholder="Preferensi warna, kontak PIC, dll..." />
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
              {isEditing ? "Simpan Perubahan" : "Tambah Pelanggan"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
