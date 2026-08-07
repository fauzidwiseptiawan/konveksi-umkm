"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Boxes,
  CheckCircle2,
  Hourglass,
  Loader2,
  Settings,
  SkipForward,
  User,
} from "lucide-react";
import { useEffect, useMemo } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  ComboboxSelect,
  type ComboboxOption,
} from "@/components/ui/combobox-select";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useUpdateProductionLog } from "@/hooks/queries/use-production-log-queries";
import { useUsers } from "@/hooks/queries/use-user-queries";
import type {
  ProductionLog,
  ProductionStage
} from "@/types/entities/production-log.types";

const logSchema = z.object({
  status: z.enum(["PENDING", "IN_PROGRESS", "DONE", "SKIPPED"]),
  staffId: z.string().optional().or(z.literal("")),
  notes: z.string().max(1000).optional().or(z.literal("")),
});

type LogFormData = z.infer<typeof logSchema>;

interface ProductionLogSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  log: ProductionLog | null;
}

const STAGE_LABELS: Record<ProductionStage, string> = {
  SCREEN_PREP: "1. Afdruk & Screen Prep",
  SETUP: "2. Setting Meja & Tinta",
  PRINTING: "3. Gesut & Sablon",
  CURING: "4. Curing & Heat Press",
  QC_CHECK: "5. Inspection & Quality Control",
  PACKING: "6. Packing & Packaging",
};

export function ProductionLogSheet({
  open,
  onOpenChange,
  log,
}: ProductionLogSheetProps) {
  const updateMutation = useUpdateProductionLog();
  const { data: usersData } = useUsers({ limit: 100 });
  const staffList = usersData?.data ?? [];

  const staffOptions: ComboboxOption[] = useMemo(() => {
    return staffList.map((user) => ({
      value: user.id,
      label: user.name,
      sublabel: user.email,
      searchValue: `${user.name} ${user.email}`,
    }));
  }, [staffList]);

  const isPending = updateMutation.isPending;

  const form = useForm<LogFormData>({
    resolver: zodResolver(logSchema),
    defaultValues: {
      status: "PENDING",
      staffId: "",
      notes: "",
    },
  });

  useEffect(() => {
    if (log && open) {
      form.reset({
        status: log.status,
        staffId: log.staffId ?? "",
        notes: log.notes ?? "",
      });
    }
  }, [log, open, form]);

  const onSubmit = (data: LogFormData) => {
    if (!log) return;

    updateMutation.mutate(
      {
        id: log.id,
        data: {
          status: data.status,
          staffId: data.staffId || undefined,
          notes: data.notes || undefined,
        },
      },
      {
        onSuccess: () => {
          toast.success("Status log produksi berhasil diperbarui.");
          onOpenChange(false);
        },
        onError: (err) => {
          toast.error(err.message || "Gagal memperbarui status log produksi.");
        },
      },
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-md md:max-w-lg flex flex-col h-full p-0 gap-0"
      >
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col h-full w-full"
        >
          {/* ZONA 1: FIXED HEADER */}
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="flex items-center gap-2 font-bold text-xl">
              <Boxes className="size-5 text-primary" />
              Update Tahap Operasional Pabrik
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Catat kemajuan pengerjaan, tetapkan operator pabrik, dan catat
              kendala teknis.
            </SheetDescription>
          </SheetHeader>

          {/* ZONA 2: SCROLLABLE BODY (p-4 padding) */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {log && (
              <div className="rounded-xl border bg-muted/40 p-3 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">
                    Nomor SPK / Order:
                  </span>
                  <Badge
                    variant="outline"
                    className="font-mono font-bold text-xs"
                  >
                    {log.order?.orderNumber ?? "SPK Unnamed"}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground font-medium">
                    Pelanggan:
                  </span>
                  <span className="font-semibold text-foreground">
                    {log.order?.customer?.name ?? "Umum"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t pt-2">
                  <span className="text-muted-foreground font-medium">
                    Tahap Produksi:
                  </span>
                  <span className="font-bold text-primary">
                    {STAGE_LABELS[log.stage] ?? log.stage}
                  </span>
                </div>
              </div>
            )}

            <FieldGroup className="gap-3">
              <Controller
                control={form.control}
                name="status"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel
                      htmlFor="prod-log-status"
                      className="font-semibold text-xs"
                    >
                      Status Pengerjaan *
                    </FieldLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <SelectTrigger
                        id="prod-log-status"
                        className="text-xs rounded-xl"
                      >
                        <SelectValue placeholder="Pilih status pengerjaan" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="PENDING">
                          <div className="flex items-center gap-2">
                            <Hourglass className="w-4 h-4" />
                            <span>PENDING (Menunggu)</span>
                          </div>
                        </SelectItem>

                        <SelectItem value="IN_PROGRESS">
                          <div className="flex items-center gap-2">
                            <Settings className="w-4 h-4" />
                            <span>IN_PROGRESS (Sedang Dikerjakan)</span>
                          </div>
                        </SelectItem>

                        <SelectItem value="DONE">
                          <div className="flex items-center gap-2">
                            <CheckCircle2 className="w-4 h-4" />
                            <span>DONE (Selesai Tahap)</span>
                          </div>
                        </SelectItem>

                        <SelectItem value="SKIPPED">
                          <div className="flex items-center gap-2">
                            <SkipForward className="w-4 h-4" />
                            <span>SKIPPED (Dilewati)</span>
                          </div>
                        </SelectItem>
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
                name="staffId"
                render={({ field }) => (
                  <Field>
                    <FieldLabel
                      htmlFor="prod-log-staff"
                      className="font-semibold text-xs flex items-center gap-1"
                    >
                      <User className="size-3.5 text-muted-foreground" />{" "}
                      Operator / Staff Bertanggung Jawab
                    </FieldLabel>
                    <ComboboxSelect
                      options={staffOptions}
                      value={field.value || ""}
                      onValueChange={field.onChange}
                      placeholder="Pilih operator pabrik (opsional)..."
                      searchPlaceholder="Cari nama atau email operator..."
                      emptyText="Operator tidak ditemukan."
                      triggerClassName="h-10 rounded-xl text-xs"
                    />
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="notes"
                render={({ field }) => (
                  <Field>
                    <FieldLabel
                      htmlFor="prod-log-notes"
                      className="font-semibold text-xs"
                    >
                      Catatan Kendala & Operasional Pabrik
                    </FieldLabel>
                    <Textarea
                      {...field}
                      id="prod-log-notes"
                      rows={3}
                      placeholder="Contoh: Pengeringan butuh tambahan 15 menit, percampuran warna sablon match 100%..."
                      className="rounded-xl text-xs"
                    />
                  </Field>
                )}
              />
            </FieldGroup>
          </div>

          {/* ZONA 3: FIXED FOOTER */}
          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="rounded-xl text-xs"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={isPending}
              className="rounded-xl text-xs font-semibold"
            >
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Simpan Update Status
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
