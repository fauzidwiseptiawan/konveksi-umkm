"use client";

import { useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Loader2 } from "lucide-react";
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
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useMarkInvoicePaid } from "@/hooks/queries/use-invoice-queries";
import type { Invoice } from "@/types/entities/invoice.types";

const markPaidSchema = z.object({
  paymentMethod: z.string().min(1, "Metode pembayaran wajib diisi"),
  paidAt: z.string().optional(),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

type MarkPaidFormData = z.infer<typeof markPaidSchema>;

interface MarkPaidDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
}

export function MarkPaidDialog({ open, onOpenChange, invoice }: MarkPaidDialogProps) {
  const markPaidMutation = useMarkInvoicePaid();
  const isPending = markPaidMutation.isPending;

  const form = useForm<MarkPaidFormData>({
    resolver: zodResolver(markPaidSchema),
    defaultValues: {
      paymentMethod: "TRANSFER",
      paidAt: new Date().toISOString().split("T")[0],
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        paymentMethod: "TRANSFER",
        paidAt: new Date().toISOString().split("T")[0],
        notes: "",
      });
    }
  }, [open, form]);

  const onSubmit = (data: MarkPaidFormData) => {
    if (!invoice) return;

    markPaidMutation.mutate(
      {
        id: invoice.id,
        data: {
          paymentMethod: data.paymentMethod,
          paidAt: data.paidAt ? new Date(data.paidAt).toISOString() : undefined,
          notes: data.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Faktur berhasil ditandai sebagai Lunas.");
          onOpenChange(false);
        },
        onError: (err: any) => {
          toast.error(err.message || "Gagal memperbarui status pembayaran faktur.");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-bold text-xl">
            <CheckCircle2 className="size-5 text-emerald-500" />
            Tandai Lunas Faktur
          </DialogTitle>
          <DialogDescription>
            Konfirmasi pelunasan faktur ini secara langsung dengan mencatat metode dan tanggal pembayaran.
          </DialogDescription>
        </DialogHeader>

        {invoice && (
          <div className="mb-2 rounded-lg border bg-muted/40 p-3 text-xs space-y-1">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Nomor Faktur:</span>
              <span className="font-mono font-semibold">{invoice.invoiceNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total Tagihan:</span>
              <span className="font-bold text-foreground">
                {new Intl.NumberFormat("id-ID", {
                  style: "currency",
                  currency: "IDR",
                  minimumFractionDigits: 0,
                }).format(Number(invoice.order?.totalAmount ?? 0))}
              </span>
            </div>
          </div>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-1">
          <FieldGroup className="gap-3">
            <Controller
              control={form.control}
              name="paymentMethod"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="mark-pay-method" className="font-semibold text-xs">
                    Metode Pembayaran *
                  </FieldLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <SelectTrigger id="mark-pay-method" className="text-xs">
                      <SelectValue placeholder="Pilih metode pembayaran" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="TRANSFER">TRANSFER BANK</SelectItem>
                      <SelectItem value="CASH">TUNAI / CASH</SelectItem>
                      <SelectItem value="QRIS">QRIS / E-WALLET</SelectItem>
                    </SelectContent>
                  </Select>
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="paidAt"
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="mark-pay-date" className="font-semibold text-xs">
                    Tanggal Pembayaran
                  </FieldLabel>
                  <Input {...field} id="mark-pay-date" type="date" />
                  {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                </Field>
              )}
            />

            <Controller
              control={form.control}
              name="notes"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="mark-pay-notes" className="font-semibold text-xs">
                    Catatan Pembayaran
                  </FieldLabel>
                  <Textarea {...field} id="mark-pay-notes" rows={2} placeholder="Referensi transfer, nama penyetor, dll..." />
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
              Tandai Lunas
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
