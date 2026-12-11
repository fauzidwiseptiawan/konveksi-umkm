"use client";

import * as React from "react";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Switch } from "@/components/ui/switch";
import { useUpdateAlertRule } from "@/hooks/queries/use-report-queries";
import type { AlertRule } from "@/types/entities/report.types";

interface EditAlertRuleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  rule: AlertRule | null;
}

export function EditAlertRuleSheet({ open, onOpenChange, rule }: EditAlertRuleSheetProps) {
  const updateRuleMutation = useUpdateAlertRule();
  const [threshold, setThreshold] = React.useState<number>(0);
  const [targetRole, setTargetRole] = React.useState<string>("ADMIN");
  const [isEnabled, setIsEnabled] = React.useState<boolean>(true);

  React.useEffect(() => {
    if (rule) {
      setThreshold(rule.threshold || 0);
      setTargetRole(rule.targetRole || "ADMIN");
      setIsEnabled(rule.isEnabled ?? true);
    }
  }, [rule]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rule) return;

    try {
      await updateRuleMutation.mutateAsync({
        type: rule.type,
        data: {
          threshold: Number(threshold),
          targetRole,
          isEnabled,
        },
      });
      toast.success("Aturan peringatan berhasil diperbarui!");
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err.message || "Gagal memperbarui aturan peringatan");
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="sm:max-w-md flex flex-col h-full">
        <SheetHeader className="border-b pb-4">
          <SheetTitle>Edit Aturan Peringatan</SheetTitle>
          <SheetDescription>
            Konfigurasi ambang batas (threshold), target role penerima, dan status pengaktifan aturan alert:{" "}
            <span className="font-semibold text-foreground">{rule?.type}</span>
          </SheetDescription>
        </SheetHeader>

        <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between overflow-y-auto">
          <div className="space-y-5 p-4">
            <Field>
              <FieldLabel className="font-semibold text-xs">Ambang Batas (Threshold)</FieldLabel>
              <Input
                type="number"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                placeholder="Misal: 5"
                min={0}
                required
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Batas jumlah minimum stok/overdue hari sebelum peringatan otomatis terpicu.
              </p>
            </Field>

            <Field>
              <FieldLabel className="font-semibold text-xs">Target Peran / Role</FieldLabel>
              <Input
                value={targetRole}
                onChange={(e) => setTargetRole(e.target.value)}
                placeholder="Misal: ADMIN, OWNER, MANAGER"
                required
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Pengguna dengan peran ini yang akan menerima notifikasi/alert.
              </p>
            </Field>

            <div className="flex items-center justify-between rounded-lg border p-3.5 shadow-xs">
              <div className="space-y-0.5">
                <label className="text-xs font-semibold cursor-pointer">Status Aktif</label>
                <p className="text-[11px] text-muted-foreground">
                  Aktifkan atau non-aktifkan evaluasi otomatis aturan ini.
                </p>
              </div>
              <Switch checked={isEnabled} onCheckedChange={setIsEnabled} />
            </div>
          </div>

          <SheetFooter className="border-t p-4 flex gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={updateRuleMutation.isPending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={updateRuleMutation.isPending}>
              {updateRuleMutation.isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              Simpan Perubahan
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
