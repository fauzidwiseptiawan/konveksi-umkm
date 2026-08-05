"use client";

import { useMemo, useState } from "react";
import { Layers, Loader2, Package, PlusCircle, User } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { ComboboxOption, ComboboxSelect } from "@/components/ui/combobox-select";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { useCreateDesign } from "@/hooks/queries/use-design-queries";
import { useOrders } from "@/hooks/queries/use-order-queries";
import { ApiClientError } from "@/services/api-client";
import type { Order } from "@/types/entities/order.types";

interface DesignCreateSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccessCreated?: (designId: string) => void;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

export function DesignCreateSheet({
  open,
  onOpenChange,
  onSuccessCreated,
}: DesignCreateSheetProps) {
  const [selectedOrderId, setSelectedOrderId] = useState<string>("");
  const [selectedOrderObj, setSelectedOrderObj] = useState<Order | null>(null);

  const { data: ordersData, isLoading: isLoadingOrders } = useOrders({ limit: 100 });
  const createDesignMutation = useCreateDesign();

  const rawOrders = ordersData as any;
  const orders: Order[] = Array.isArray(rawOrders?.data)
    ? rawOrders.data
    : Array.isArray(rawOrders)
      ? rawOrders
      : [];

  // Filter orders that don't have a design yet or list all
  const availableOrders = useMemo(
    () => orders.filter((o) => !o.design),
    [orders]
  );

  const orderOptions: ComboboxOption[] = useMemo(
    () =>
      availableOrders.map((o) => ({
        value: o.id,
        label: `${o.orderNumber} - ${o.customer?.name || "Pelanggan General"}`,
        sublabel: `Total: ${formatRupiah(Number(o.totalAmount))} | ${o.sablonTechnique || "Plastisol"}`,
        searchValue: `${o.orderNumber} ${o.customer?.name || ""} ${o.totalAmount}`,
      })),
    [availableOrders]
  );

  const handleOrderChange = (orderId: string) => {
    setSelectedOrderId(orderId);
    const found = availableOrders.find((o) => o.id === orderId);
    setSelectedOrderObj(found || null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOrderId) {
      toast.error("Silakan pilih nomor pesanan terlebih dahulu.");
      return;
    }

    createDesignMutation.mutate(
      { orderId: selectedOrderId },
      {
        onSuccess: (res: any) => {
          const created = res?.data || res;
          toast.success(`Draft desain baru untuk order #${selectedOrderObj?.orderNumber || ""} berhasil dibuat!`);
          onOpenChange(false);
          setSelectedOrderId("");
          setSelectedOrderObj(null);

          if (created?.id && onSuccessCreated) {
            onSuccessCreated(created.id);
          }
        },
        onError: (err) => {
          if (err instanceof ApiClientError) {
            toast.error(err.message || "Gagal membuat draft desain.");
          } else {
            toast.error("Terjadi kesalahan saat membuat draft desain.");
          }
        },
      }
    );
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0"
      >
        <form onSubmit={handleSubmit} className="flex flex-col h-full w-full">
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="flex items-center gap-2 text-base font-semibold">
              <Layers className="size-5 text-primary" />
              Buat Draft Desain Baru untuk Pesanan
            </SheetTitle>
            <SheetDescription className="text-xs">
              Pilih nomor pesanan (SPK Order) pelanggan yang belum memiliki lembar desain terdaftar.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="select-order-design" className="font-semibold text-xs flex items-center gap-1.5">
                  <Package className="size-3.5 text-primary" />
                  Pilih Pesanan Pelanggan (Combobox Search) *
                </FieldLabel>
                <ComboboxSelect
                  options={orderOptions}
                  value={selectedOrderId}
                  onValueChange={handleOrderChange}
                  placeholder={isLoadingOrders ? "Memuat pesanan..." : "Cari / pilih nomor pesanan atau pelanggan..."}
                  searchPlaceholder="Ketik nomor order atau nama pelanggan..."
                  emptyText="Semua pesanan sudah memiliki desain atau tidak ditemukan."
                  disabled={isLoadingOrders}
                />
              </Field>

              {/* Selected Order Summary Card */}
              {selectedOrderObj && (
                <div className="rounded-xl border bg-muted/40 p-4 text-xs space-y-2.5">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-bold text-foreground flex items-center gap-1.5 text-sm">
                      <User className="size-4 text-primary" />
                      {selectedOrderObj.customer?.name || "Pelanggan General"}
                    </span>
                    <span className="font-mono font-semibold text-muted-foreground">
                      {selectedOrderObj.orderNumber}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-muted-foreground">
                    <div>
                      <span className="block text-[11px]">Teknik Sablon:</span>
                      <span className="font-semibold text-foreground">
                        {selectedOrderObj.sablonTechnique || "Plastisol Premium"}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px]">Jumlah Warna:</span>
                      <span className="font-semibold text-foreground">
                        {selectedOrderObj.colorCount ? `${selectedOrderObj.colorCount} Warna` : "Full Color"}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </FieldGroup>
          </div>

          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="h-9 rounded-xl text-xs font-semibold px-4"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={createDesignMutation.isPending || !selectedOrderId}
              className="h-9 rounded-xl text-xs font-semibold px-4 gap-2 shadow-xs"
            >
              {createDesignMutation.isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <PlusCircle className="size-4 stroke-[2.5]" />
              )}
              Terbitkan Draft Desain
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
