"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { BanknoteIcon, Loader2, Upload, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { AppQrCode } from "@/components/ui/app-qr-code";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreatePayment } from "@/hooks/queries/use-payment-queries";
import type { Invoice } from "@/types/entities/invoice.types";

const paymentSchema = z.object({
  amount: z.number().positive("Nominal pembayaran harus lebih dari 0"),
  paymentMethod: z.enum(["CASH", "TRANSFER", "QRIS"]),
  type: z.enum(["DP", "PARTIAL", "FULL"]),
  paidAt: z.string().optional(),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

interface PaymentSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  invoice: Invoice | null;
}

export function PaymentSheet({
  open,
  onOpenChange,
  invoice,
}: PaymentSheetProps) {
  const createPaymentMutation = useCreatePayment();
  const isPending = createPaymentMutation.isPending;
  const [proofFile, setProofFile] = useState<File | null>(null);

  const form = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      amount: 0,
      paymentMethod: "TRANSFER",
      type: "DP",
      paidAt: new Date().toISOString().split("T")[0],
      notes: "",
    },
  });

  // Calculate remaining bill
  const totalAmount = Number(invoice?.order?.totalAmount ?? 0);
  const totalPaid = Number(
    invoice?.payments?.reduce((sum, p) => sum + Number(p.amount), 0) ?? 0,
  );
  const remaining = totalAmount - totalPaid;

  useEffect(() => {
    if (open && invoice) {
      form.reset({
        amount: remaining > 0 ? remaining : 0,
        paymentMethod: "TRANSFER",
        type: remaining === totalAmount ? "DP" : "PARTIAL",
        paidAt: new Date().toISOString().split("T")[0],
        notes: "",
      });
      setProofFile(null);
    }
  }, [open, invoice, form, remaining, totalAmount]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setProofFile(e.target.files[0]);
    }
  };

  const onSubmit = (data: PaymentFormData) => {
    if (!invoice) return;

    if (data.amount > remaining) {
      toast.error(
        `Nominal pembayaran melebihi sisa tagihan (${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(remaining)})`,
      );
      return;
    }

    const formData = new FormData();
    formData.append("invoiceId", invoice.id);
    formData.append("amount", String(data.amount));
    formData.append("paymentMethod", data.paymentMethod);
    formData.append("type", data.type);
    if (data.paidAt) {
      formData.append("paidAt", new Date(data.paidAt).toISOString());
    }
    if (data.notes) {
      formData.append("notes", data.notes);
    }
    if (proofFile) {
      formData.append("proof", proofFile);
    }

    createPaymentMutation.mutate(formData, {
      onSuccess: () => {
        toast.success("Pembayaran berhasil dicatat.");
        onOpenChange(false);
      },
      onError: (err: any) => {
        toast.error(err.message || "Gagal mencatat pembayaran.");
      },
    });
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
              <BanknoteIcon className="size-5 text-primary" />
              Catat Pembayaran
            </SheetTitle>
            <SheetDescription>
              Masukkan nominal cicilan, DP, atau pelunasan beserta bukti transfer
              pendukung.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {invoice && (
              <div className="rounded-lg border bg-muted/40 p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Faktur / Order:</span>
                  <span className="font-mono font-semibold">
                    {invoice.invoiceNumber} / {invoice.order?.orderNumber}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Pelanggan:</span>
                  <span className="font-semibold">
                    {invoice.order?.customer?.name ?? "-"}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-1 mt-1 font-mono">
                  <span className="text-muted-foreground">Total Tagihan:</span>
                  <span>
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(totalAmount)}
                  </span>
                </div>
                <div className="flex justify-between font-mono text-emerald-600 dark:text-emerald-400">
                  <span className="text-muted-foreground">Telah Dibayar:</span>
                  <span>
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(totalPaid)}
                  </span>
                </div>
                <div className="flex justify-between font-mono text-amber-600 dark:text-amber-400 font-bold">
                  <span className="text-muted-foreground">Sisa Tagihan:</span>
                  <span>
                    {new Intl.NumberFormat("id-ID", {
                      style: "currency",
                      currency: "IDR",
                      minimumFractionDigits: 0,
                    }).format(remaining)}
                  </span>
                </div>
              </div>
            )}

            <FieldGroup className="gap-3">
              <div className="grid grid-cols-2 gap-3">
                <Controller
                  control={form.control}
                  name="amount"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="pay-amount"
                        className="font-semibold text-xs"
                      >
                        Nominal Bayar (Rp) *
                      </FieldLabel>
                      <Input
                        {...field}
                        id="pay-amount"
                        type="number"
                        placeholder="1000000"
                        onChange={(e) => field.onChange(Number(e.target.value))}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="type"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="pay-type"
                        className="font-semibold text-xs"
                      >
                        Tipe Pembayaran *
                      </FieldLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="pay-type" className="text-xs">
                          <SelectValue placeholder="Tipe" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="DP">Uang Muka (DP)</SelectItem>
                          <SelectItem value="PARTIAL">
                            Cicilan (Partial)
                          </SelectItem>
                          <SelectItem value="FULL">Pelunasan (Full)</SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Controller
                  control={form.control}
                  name="paymentMethod"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="pay-method"
                        className="font-semibold text-xs"
                      >
                        Metode *
                      </FieldLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="pay-method" className="text-xs">
                          <SelectValue placeholder="Metode" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="TRANSFER">TRANSFER BANK</SelectItem>
                          <SelectItem value="CASH">TUNAI / CASH</SelectItem>
                          <SelectItem value="QRIS">QRIS / E-WALLET</SelectItem>
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="paidAt"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="pay-date"
                        className="font-semibold text-xs"
                      >
                        Tanggal Pembayaran
                      </FieldLabel>
                      <Input {...field} id="pay-date" type="date" />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              {/* Dynamic QR Code Generator for QRIS Payment */}
              {form.watch("paymentMethod") === "QRIS" && (
                <AppQrCode
                  value={`${typeof window !== "undefined" ? window.location.origin : ""}/dashboard/invoice/${invoice?.id}?pay=${form.watch("amount")}`}
                  title="QRIS Standar Pembayaran"
                  subtitle={`Pindai untuk melakukan pembayaran sebesar ${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", minimumFractionDigits: 0 }).format(form.watch("amount") || 0)}`}
                  size={130}
                />
              )}

              {/* Bukti Bayar / Image Upload (Opsional) */}
              <Field>
                <FieldLabel className="font-semibold text-xs">
                  Bukti Pembayaran (Opsional)
                </FieldLabel>
                <div className="flex flex-col gap-2">
                  {proofFile ? (
                    <div className="flex items-center justify-between rounded-lg border bg-muted/40 p-2 text-xs">
                      <span className="truncate font-semibold max-w-62.5">
                        {proofFile.name}
                      </span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-6 text-destructive hover:bg-destructive/10"
                        onClick={() => setProofFile(null)}
                      >
                        <X className="size-4" />
                      </Button>
                    </div>
                  ) : (
                    <label
                      htmlFor="proof-upload"
                      className="flex flex-col items-center justify-center rounded-xl border border-dashed p-4 text-center cursor-pointer hover:bg-muted/30 transition-colors"
                    >
                      <Upload className="size-5 text-muted-foreground mb-1.5" />
                      <span className="text-xs font-semibold text-foreground">
                        Klik jika ingin upload bukti (opsional)
                      </span>
                      <span className="text-[10px] text-muted-foreground">
                        PNG, JPG, JPEG (maks. 5MB)
                      </span>
                      <input
                        id="proof-upload"
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleFileChange}
                      />
                    </label>
                  )}
                </div>
              </Field>

              <Controller
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <Field>
                    <FieldLabel
                      htmlFor="pay-notes"
                      className="font-semibold text-xs"
                    >
                      Catatan
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id="pay-notes"
                      rows={2}
                      placeholder="Keterangan tambahan..."
                    />
                  </Field>
                )}
              />
            </FieldGroup>
          </div>

          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending} className="rounded-xl">
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Simpan Pembayaran
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
