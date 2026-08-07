"use client";

import { useMemo } from "react";

import {
  CalendarIcon,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  Hash,
  Layers,
  Loader2,
  Package,
  Palette,
  Percent,
  Plus,
  PlusCircle,
  ReceiptText,
  Shirt,
  Trash2,
  User,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { type ComboboxOption, ComboboxSelect } from "@/components/ui/combobox-select";
import { DatePicker } from "@/components/ui/date-picker";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useCustomers } from "@/hooks/queries/use-customer-queries";
import { useOrders } from "@/hooks/queries/use-order-queries";
import { useProducts } from "@/hooks/queries/use-product-queries";
import type { Customer } from "@/types/entities/customer.types";
import type { Order } from "@/types/entities/order.types";
import type { Product } from "@/types/entities/product.types";

import type { InvoiceTemplateType } from "./invoice-paper";

export interface DynamicOrderItemForm {
  id: string;
  productId: string;
  size: string;
  quantity: number;
  unitPrice: number;
  subtotal: number;
  notes?: string;
}

interface InvoiceFormProps {
  mode: "select" | "create";
  onModeChange: (mode: "select" | "create") => void;
  templateType: InvoiceTemplateType;
  onTemplateTypeChange: (type: InvoiceTemplateType) => void;
  // Select existing order props
  selectedOrderId: string;
  onSelectOrder: (orderId: string, order?: Order) => void;
  selectedOrder?: Order | null;
  // Create new order props
  customerId: string;
  onCustomerIdChange: (id: string, customerObj?: Customer) => void;
  sablonTechnique: string;
  onSablonTechniqueChange: (val: string) => void;
  colorCount: number;
  onColorCountChange: (val: number) => void;
  deadline: string;
  onDeadlineChange: (val: string) => void;
  estimatedProductionTime?: string;
  onEstimatedProductionTimeChange?: (val: string) => void;
  materialStandard?: string;
  onMaterialStandardChange?: (val: string) => void;
  dpPercentage?: number;
  onDpPercentageChange?: (val: number) => void;
  items: DynamicOrderItemForm[];
  onAddItem: () => void;
  onRemoveItem: (id: string) => void;
  onUpdateItem: (id: string, field: keyof DynamicOrderItemForm, value: any) => void;
  // Shared props
  dueAt: string;
  onDueAtChange: (val: string) => void;
  notes: string;
  onNotesChange: (val: string) => void;
  onSubmit: () => void;
  isSubmitting?: boolean;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

const SIZE_OPTIONS = ["XS", "S", "M", "L", "XL", "XXL", "XXXL", "FREE_SIZE"];
const SABLON_OPTIONS = [
  "Plastisol Premium",
  "DTF (Direct to Film)",
  "Rubber / Waterbased",
  "Bordir Komputer",
  "Sublimasi Fullprint",
  "Polyflex Vinyl",
];
const MATERIAL_OPTIONS = [
  "Cotton Combed 30s Premium",
  "Cotton Combed 24s Reaktif",
  "Pique Cotton / Polo",
  "Taslan / Micro Waterproof",
  "Drill High Quality",
  "Fleece / Baby Terry",
];
const ESTIMATED_TIME_OPTIONS = [
  "3 - 5 Hari Kerja (Express)",
  "7 - 14 Hari Kerja",
  "14 - 21 Hari Kerja",
  "21 - 30 Hari Kerja",
];

export function InvoiceForm({
  mode,
  onModeChange,
  templateType,
  onTemplateTypeChange,
  selectedOrderId,
  onSelectOrder,
  selectedOrder,
  customerId,
  onCustomerIdChange,
  sablonTechnique,
  onSablonTechniqueChange,
  colorCount,
  onColorCountChange,
  deadline,
  onDeadlineChange,
  estimatedProductionTime = "7 - 14 Hari Kerja",
  onEstimatedProductionTimeChange,
  materialStandard = "Cotton Combed 30s Premium",
  onMaterialStandardChange,
  dpPercentage = 50,
  onDpPercentageChange,
  items,
  onAddItem,
  onRemoveItem,
  onUpdateItem,
  dueAt,
  onDueAtChange,
  notes,
  onNotesChange,
  onSubmit,
  isSubmitting = false,
}: InvoiceFormProps) {
  const { data: ordersRes, isLoading: isLoadingOrders } = useOrders({ limit: 50 });
  const { data: customersRes, isLoading: isLoadingCustomers } = useCustomers({ limit: 100 });
  const { data: productsRes, isLoading: isLoadingProducts } = useProducts({ limit: 100 });

  // Unpack responses
  const rawOrders = ordersRes as any;
  const orders: Order[] = Array.isArray(rawOrders?.data) ? rawOrders.data : Array.isArray(rawOrders) ? rawOrders : [];

  const rawCustomers = customersRes as any;
  const customers: Customer[] = Array.isArray(rawCustomers?.data)
    ? rawCustomers.data
    : Array.isArray(rawCustomers)
      ? rawCustomers
      : [];

  const rawProducts = productsRes as any;
  const products: Product[] = Array.isArray(rawProducts?.data)
    ? rawProducts.data
    : Array.isArray(rawProducts)
      ? rawProducts
      : [];

  // Options for Combobox
  const orderOptions: ComboboxOption[] = useMemo(
    () =>
      orders.map((o) => ({
        value: o.id,
        label: `${o.orderNumber} - ${o.customer?.name || "Pelanggan General"}`,
        sublabel: `Total: ${formatRupiah(Number(o.totalAmount))}`,
        searchValue: `${o.orderNumber} ${o.customer?.name || ""} ${o.totalAmount}`,
      })),
    [orders],
  );

  const customerOptions: ComboboxOption[] = useMemo(
    () =>
      customers.map((c) => ({
        value: c.id,
        label: c.name,
        sublabel: `Telp: ${c.phone || "-"}${c.email ? ` | ${c.email}` : ""}`,
        searchValue: `${c.name} ${c.phone} ${c.email || ""}`,
      })),
    [customers],
  );

  const productOptions: ComboboxOption[] = useMemo(
    () =>
      products.map((p) => ({
        value: p.id,
        label: p.name,
        searchValue: `${p.name} ${p.sku || ""} ${p.price || ""}`,
      })),
    [products],
  );

  const handleOrderChange = (orderId: string) => {
    const orderObj = orders.find((o) => o.id === orderId);
    onSelectOrder(orderId, orderObj);
  };

  const handleCustomerChange = (cId: string) => {
    const cObj = customers.find((c) => c.id === cId);
    onCustomerIdChange(cId, cObj);
  };

  const handleProductSelect = (itemId: string, pId: string) => {
    const pObj = products.find((p) => p.id === pId);
    const unitPrice = pObj ? Number(pObj.price) : 0;
    onUpdateItem(itemId, "productId", pId);
    onUpdateItem(itemId, "unitPrice", unitPrice);
  };

  const totalNewOrderAmount = items.reduce((sum, item) => sum + (Number(item.subtotal) || 0), 0);

  return (
    <div className="flex flex-col h-full rounded-2xl border bg-card shadow-sm overflow-hidden min-h-0">
      {/* 1. PINNED TOP HEADER */}
      <div className="flex flex-col gap-3.5 shrink-0 p-5 md:p-6 pb-4 border-b bg-card">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ReceiptText className="size-5" />
            </div>
            <div>
              <h2 className="font-bold text-base md:text-lg leading-tight">Konfigurasi Faktur & Pesanan</h2>
              <p className="text-xs text-muted-foreground">Pilih alur pesanan & sesuaikan jenis lembar faktur.</p>
            </div>
          </div>
        </div>

        {/* Mode Switcher: Select Existing Order vs Create New Order */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-muted/80 p-1 text-xs">
          <button
            type="button"
            onClick={() => onModeChange("select")}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 font-semibold transition-all ${
              mode === "select"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Package className="size-3.5" />
            Pilih Pesanan Ada
          </button>
          <button
            type="button"
            onClick={() => onModeChange("create")}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 font-semibold transition-all ${
              mode === "create"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <PlusCircle className="size-3.5 text-primary" />+ Buat Pesanan Baru
          </button>
        </div>

        {/* Tabs Pilihan Jenis Invoice Preview dengan Icon */}
        <Tabs value={templateType} onValueChange={(val) => onTemplateTypeChange(val as InvoiceTemplateType)}>
          <TabsList className="grid w-full grid-cols-3 h-9">
            <TabsTrigger value="invoice" className="text-xs font-semibold gap-1.5">
              <FileText className="size-3.5" />
              Standard
            </TabsTrigger>
            <TabsTrigger value="payment" className="text-xs font-semibold gap-1.5">
              <CreditCard className="size-3.5" />
              Pembayaran
            </TabsTrigger>
            <TabsTrigger value="business" className="text-xs font-semibold gap-1.5">
              <Shirt className="size-3.5" />
              Produksi
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* 2. SHADCN SCROLLAREA BODY WITH PERFECT PADDING */}
      <ScrollArea className="flex-1 min-h-0 w-full">
        <div className="p-5 md:p-6 space-y-5">
          {/* Template Info Banner */}
          <div className="rounded-xl border bg-muted/30 px-3.5 py-2.5 text-xs flex items-center gap-2.5">
            {templateType === "invoice" && (
              <>
                <FileText className="size-4 text-primary shrink-0" />
                <span>
                  <strong className="text-foreground">Faktur Standard:</strong> Penagihan transaksi penjualan barang &
                  jasa konveksi umum.
                </span>
              </>
            )}
            {templateType === "payment" && (
              <>
                <CreditCard className="size-4 text-emerald-600 shrink-0" />
                <span>
                  <strong className="text-foreground">Faktur Pembayaran:</strong> Menampilkan skema Uang Muka (DP 50%) &
                  instruksi pelunasan.
                </span>
              </>
            )}
            {templateType === "business" && (
              <>
                <Shirt className="size-4 text-amber-600 shrink-0" />
                <span>
                  <strong className="text-foreground">Faktur & SPK Produksi:</strong> Menampilkan spesifikasi teknis
                  sablon/bordir, warna, & deadline.
                </span>
              </>
            )}
          </div>

          {/* MODE 1: PILIH PESANAN YANG ADA (SELECTION WITH SEARCHABLE COMBOBOX) */}
          {mode === "select" && (
            <FieldGroup className="gap-4">
              <Field>
                <FieldLabel htmlFor="select-order" className="font-semibold text-xs flex items-center gap-1.5">
                  <Package className="size-3.5 text-primary" />
                  Pilih Pesanan Pelanggan (Combobox Search) *
                </FieldLabel>
                <ComboboxSelect
                  options={orderOptions}
                  value={selectedOrderId}
                  onValueChange={handleOrderChange}
                  placeholder={isLoadingOrders ? "Memuat pesanan..." : "Cari / pilih nomor pesanan atau pelanggan..."}
                  searchPlaceholder="Ketik nomor order atau nama pelanggan..."
                  emptyText="Pesanan tidak ditemukan."
                  disabled={isLoadingOrders}
                />
              </Field>

              {/* Selected Order Summary Card */}
              {selectedOrder && (
                <div className="rounded-xl border bg-muted/40 p-4 text-xs space-y-2.5">
                  <div className="flex items-center justify-between border-b pb-2">
                    <span className="font-bold text-foreground flex items-center gap-1.5 text-sm">
                      <User className="size-4 text-primary" />
                      {selectedOrder.customer?.name || "Pelanggan General"}
                    </span>
                    <span className="font-mono font-semibold text-muted-foreground">
                      {selectedOrder.customer?.phone || "-"}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-muted-foreground">
                    <div>
                      <span className="block text-[11px]">Total Tagihan Pesanan:</span>
                      <span className="font-bold text-foreground font-mono text-sm">
                        {formatRupiah(Number(selectedOrder.totalAmount))}
                      </span>
                    </div>
                    <div>
                      <span className="block text-[11px]">Jumlah Item Rincian:</span>
                      <span className="font-bold text-foreground text-sm">
                        {selectedOrder.items?.length || 0} Barang
                      </span>
                    </div>
                  </div>
                  {selectedOrder.sablonTechnique && (
                    <div className="text-[11px] text-muted-foreground pt-1.5 border-t flex items-center justify-between">
                      <span>Teknik Sablon:</span>
                      <span className="font-semibold text-foreground">
                        {selectedOrder.sablonTechnique} (
                        {selectedOrder.colorCount ? `${selectedOrder.colorCount} Warna` : "Full Color"})
                      </span>
                    </div>
                  )}
                </div>
              )}
            </FieldGroup>
          )}

          {/* Spesifikasi Teknis Produksi (Tampil saat mode create ATAU saat tab Produksi dipilih) */}
          {(mode === "create" || templateType === "business") && (
            <div className="rounded-xl border bg-muted/20 p-4 text-xs space-y-3.5 border-border/80 shadow-2xs">
              <h3 className="font-bold text-xs uppercase tracking-wider text-foreground flex items-center gap-1.5 border-b pb-2">
                <Shirt className="size-3.5 text-primary" />
                Spesifikasi Teknis Produksi Konveksi
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field>
                  <FieldLabel
                    htmlFor="sablon-tech"
                    className="font-semibold text-[11px] flex items-center gap-1 truncate"
                    title="Teknik Sablon / Cetak"
                  >
                    <Palette className="size-3 text-muted-foreground shrink-0" /> Teknik Sablon / Cetak
                  </FieldLabel>
                  <Select value={sablonTechnique} onValueChange={onSablonTechniqueChange}>
                    <SelectTrigger id="sablon-tech" className="text-xs h-9 w-full rounded-lg">
                      <SelectValue placeholder="Pilih teknik" />
                    </SelectTrigger>
                    <SelectContent>
                      {SABLON_OPTIONS.map((opt) => (
                        <SelectItem key={opt} value={opt} className="text-xs">
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="color-count"
                    className="font-semibold text-[11px] truncate"
                    title="Jumlah Warna Cetak"
                  >
                    Jumlah Warna Cetak
                  </FieldLabel>
                  <NumberInput
                    id="color-count"
                    min={1}
                    max={12}
                    value={colorCount}
                    onValueChange={(val) => onColorCountChange(val || 1)}
                  />
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="estimated-prod-time"
                    className="font-semibold text-[11px] flex items-center gap-1 truncate"
                    title="Estimasi Waktu Produksi"
                  >
                    <Clock className="size-3 text-muted-foreground shrink-0" /> Estimasi Waktu Produksi
                  </FieldLabel>
                  <Select
                    value={estimatedProductionTime}
                    onValueChange={(val) => onEstimatedProductionTimeChange?.(val)}
                  >
                    <SelectTrigger id="estimated-prod-time" className="text-xs h-9 w-full rounded-lg">
                      <SelectValue placeholder="Pilih estimasi waktu" />
                    </SelectTrigger>
                    <SelectContent>
                      {ESTIMATED_TIME_OPTIONS.map((opt) => (
                        <SelectItem key={opt} value={opt} className="text-xs">
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>

                <Field>
                  <FieldLabel
                    htmlFor="order-deadline"
                    className="font-semibold text-[11px] truncate"
                    title="Target Deadline Produksi"
                  >
                    Target Deadline Produksi
                  </FieldLabel>
                  <DatePicker
                    id="order-deadline"
                    value={deadline}
                    onChange={(val) => onDeadlineChange(val)}
                    className="text-xs h-9 w-full rounded-lg"
                  />
                </Field>

                <Field className="sm:col-span-2">
                  <FieldLabel
                    htmlFor="material-standard"
                    className="font-semibold text-[11px] flex items-center gap-1 truncate"
                    title="Standar Bahan Baku"
                  >
                    <Layers className="size-3 text-muted-foreground shrink-0" /> Standar Bahan Baku
                  </FieldLabel>
                  <Select value={materialStandard} onValueChange={(val) => onMaterialStandardChange?.(val)}>
                    <SelectTrigger id="material-standard" className="text-xs h-9 w-full rounded-lg">
                      <SelectValue placeholder="Pilih standar bahan baku" />
                    </SelectTrigger>
                    <SelectContent>
                      {MATERIAL_OPTIONS.map((opt) => (
                        <SelectItem key={opt} value={opt} className="text-xs">
                          {opt}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              </div>
            </div>
          )}

          {/* Form khusus Tab Pembayaran: Skema Uang Muka / DP */}
          {templateType === "payment" && (
            <div className="rounded-xl border bg-emerald-50/50 dark:bg-emerald-950/20 p-4 text-xs space-y-3 border-emerald-200 dark:border-emerald-800 shadow-2xs">
              <h3 className="font-bold text-xs uppercase tracking-wider text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5 border-b border-emerald-200 dark:border-emerald-800 pb-2">
                <CreditCard className="size-3.5 text-emerald-600" />
                Konfigurasi Skema Pembayaran & Uang Muka (DP)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <Field>
                  <FieldLabel htmlFor="dp-percentage" className="font-semibold text-[11px] flex items-center gap-1">
                    <Percent className="size-3 text-emerald-600 shrink-0" /> Persentase Uang Muka / DP (%)
                  </FieldLabel>
                  <Select value={String(dpPercentage)} onValueChange={(val) => onDpPercentageChange?.(Number(val))}>
                    <SelectTrigger id="dp-percentage" className="text-xs h-9 w-full bg-background rounded-lg">
                      <SelectValue placeholder="Pilih % DP" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="20" className="text-xs font-mono">
                        DP 20% (Booking Fee)
                      </SelectItem>
                      <SelectItem value="30" className="text-xs font-mono">
                        DP 30% (Standard)
                      </SelectItem>
                      <SelectItem value="50" className="text-xs font-mono">
                        DP 50% (Rekomendasi / 50:50)
                      </SelectItem>
                      <SelectItem value="70" className="text-xs font-mono">
                        DP 70% (Bahan Khusus)
                      </SelectItem>
                      <SelectItem value="100" className="text-xs font-mono">
                        100% (Pelunasan Di Awal)
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </Field>

                <div className="flex flex-col justify-center rounded-lg bg-background/80 p-2.5 border border-emerald-200/60 dark:border-emerald-800/60 text-[11px] space-y-1">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Persentase DP:</span>
                    <span className="font-mono font-bold text-emerald-700">{dpPercentage}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Persentase Sisa:</span>
                    <span className="font-mono font-bold text-foreground">{Math.max(0, 100 - dpPercentage)}%</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* MODE 2: BUAT PESANAN BARU (COMBOBOX FOR CUSTOMER & PRODUCTS) */}
          {mode === "create" && (
            <FieldGroup className="gap-4">
              {/* Step A: Pilih Pelanggan dengan Searchable Combobox */}
              <Field>
                <FieldLabel htmlFor="create-order-customer" className="font-semibold text-xs flex items-center gap-1.5">
                  <User className="size-3.5 text-primary" />
                  Pilih Pelanggan (Searchable Combobox) *
                </FieldLabel>
                <ComboboxSelect
                  options={customerOptions}
                  value={customerId}
                  onValueChange={handleCustomerChange}
                  placeholder={isLoadingCustomers ? "Memuat pelanggan..." : "Cari & pilih nama pelanggan..."}
                  searchPlaceholder="Ketik nama atau nomor telepon pelanggan..."
                  emptyText="Pelanggan tidak ditemukan."
                  disabled={isLoadingCustomers}
                />
              </Field>

              <Separator />

              {/* Step C: Rincian Item Barang (Dynamic Rows with Searchable Combobox) */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-xs uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <Package className="size-3.5 text-primary" />
                    Rincian Barang & Ukuran ({items.length} Item)
                  </h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={onAddItem}
                    className="h-7 text-xs gap-1.5 rounded-lg"
                  >
                    <Plus className="size-3.5" /> Tambah Baris
                  </Button>
                </div>

                <div className="space-y-3">
                  {items.map((item, idx) => (
                    <div
                      key={item.id}
                      className="relative rounded-xl border bg-muted/20 p-3.5 text-xs space-y-3 border-border/80 shadow-2xs hover:border-primary/40 transition-colors"
                    >
                      <div className="flex items-center justify-between border-b pb-1.5">
                        <span className="font-bold text-muted-foreground font-mono text-[11px]">Barang #{idx + 1}</span>
                        {items.length > 1 && (
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            className="text-destructive hover:text-destructive/80 transition-colors p-1 rounded-md"
                            title="Hapus baris item"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>

                      {/* Row 1: Product Combobox & Size Selector */}
                      <div className="flex flex-col sm:flex-row gap-2.5 items-start sm:items-center">
                        <div className="flex-1 w-full min-w-0">
                          <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                            Pilih Produk (Combobox Search) *
                          </label>
                          <ComboboxSelect
                            options={productOptions}
                            value={item.productId}
                            onValueChange={(pId) => handleProductSelect(item.id, pId)}
                            placeholder={isLoadingProducts ? "Memuat produk..." : "Cari & pilih produk..."}
                            searchPlaceholder="Ketik nama produk atau SKU..."
                            emptyText="Produk tidak ditemukan."
                            disabled={isLoadingProducts}
                          />
                        </div>

                        <div className="w-full sm:w-36 shrink-0">
                          <label className="text-[11px] font-semibold text-muted-foreground block mb-1">
                            Ukuran (Size)
                          </label>
                          <Select value={item.size} onValueChange={(sz) => onUpdateItem(item.id, "size", sz)}>
                            <SelectTrigger className="text-xs h-9 w-full rounded-lg">
                              <SelectValue placeholder="Ukuran" />
                            </SelectTrigger>
                            <SelectContent>
                              {SIZE_OPTIONS.map((sz) => (
                                <SelectItem key={sz} value={sz} className="text-xs font-mono">
                                  Ukuran: {sz}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {/* Row 2: Qty, Unit Price, Subtotal */}
                      <div className="grid grid-cols-3 gap-2.5">
                        <div className="col-span-1">
                          <label
                            className="text-[11px] font-semibold text-muted-foreground block mb-1 truncate"
                            title="Jumlah (Qty)"
                          >
                            Jumlah (Qty)
                          </label>
                          <NumberInput
                            min={1}
                            value={item.quantity}
                            onValueChange={(val) => onUpdateItem(item.id, "quantity", val || 1)}
                          />
                        </div>

                        <div className="col-span-1">
                          <label
                            className="text-[11px] font-semibold text-muted-foreground block mb-1 truncate"
                            title="Harga Satuan"
                          >
                            Harga Satuan
                          </label>
                          <NumberInput
                            min={0}
                            formatThousands
                            value={item.unitPrice}
                            onValueChange={(val) => onUpdateItem(item.id, "unitPrice", val || 0)}
                          />
                        </div>

                        <div className="col-span-1">
                          <label
                            className="text-[11px] font-semibold text-muted-foreground block mb-1 truncate"
                            title="Subtotal"
                          >
                            Subtotal
                          </label>
                          <div className="h-9 flex items-center px-2.5 font-mono font-bold text-foreground bg-muted/60 rounded-lg border text-xs w-full overflow-hidden truncate">
                            {formatRupiah(item.subtotal)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Total New Order Banner */}
                <div className="flex items-center justify-between rounded-xl bg-primary/10 border border-primary/20 p-3.5 text-xs">
                  <span className="font-bold text-foreground">Total Nilai Pesanan Baru:</span>
                  <span className="font-mono font-black text-base text-primary">
                    {formatRupiah(totalNewOrderAmount)}
                  </span>
                </div>
              </div>
            </FieldGroup>
          )}

          <Separator />

          {/* Common Section: Jatuh Tempo & Catatan Faktur */}
          <FieldGroup className="gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Field>
                <FieldLabel htmlFor="issued-date-val" className="font-semibold text-xs flex items-center gap-1.5">
                  <CalendarIcon className="size-3.5 text-muted-foreground" />
                  Tanggal Terbit
                </FieldLabel>
                <DatePicker
                  id="issued-date-val"
                  value={new Date()}
                  disabled
                  className="text-xs bg-muted/50 h-9 w-full"
                />
              </Field>

              <Field>
                <FieldLabel htmlFor="due-date-val" className="font-semibold text-xs flex items-center gap-1.5">
                  <CalendarIcon className="size-3.5 text-muted-foreground" />
                  Jatuh Tempo (Due Date)
                </FieldLabel>
                <DatePicker
                  id="due-date-val"
                  value={dueAt}
                  onChange={(val) => onDueAtChange(val)}
                  className="text-xs h-9 w-full"
                />
              </Field>
            </div>

            <Field>
              <FieldLabel htmlFor="invoice-notes-val" className="font-semibold text-xs flex items-center gap-1.5">
                <Hash className="size-3.5 text-muted-foreground" />
                {templateType === "business"
                  ? "Instruksi & Catatan Khusus Produksi"
                  : templateType === "payment"
                    ? "Instruksi Pembayaran & Rekening Bank"
                    : "Catatan & Ketentuan Faktur Penjualan"}
              </FieldLabel>
              <Textarea
                id="invoice-notes-val"
                rows={2.5}
                value={notes}
                onChange={(e) => onNotesChange(e.target.value)}
                placeholder={
                  templateType === "business"
                    ? "Contoh: Posisi sablon di dada kiri & punggung belakang. Gunakan kain Cotton Combed 30s Reaktif..."
                    : templateType === "payment"
                      ? "Contoh: Transfer ke Rekening BCA 123-456-7890 a/n Konveksi Studio. Konfirmasi pembayaran via WhatsApp..."
                      : "Tambahkan catatan khusus, nomor rekening tambahan, atau instruksi pembayaran..."
                }
                className="text-xs w-full"
              />
            </Field>
          </FieldGroup>
        </div>
      </ScrollArea>

      {/* 3. PINNED BOTTOM ACTION BAR */}
      <div className="shrink-0 p-5 md:p-6 pt-3.5 border-t bg-card">
        <Button
          type="button"
          onClick={onSubmit}
          disabled={
            isSubmitting ||
            (mode === "select" && !selectedOrderId) ||
            (mode === "create" && (!customerId || items.length === 0 || !items[0].productId))
          }
          className="w-full font-bold shadow-md rounded-xl py-5 text-sm"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="mr-2 size-4 animate-spin" /> Memproses Faktur...
            </>
          ) : mode === "create" ? (
            <>
              <CheckCircle2 className="mr-2 size-4" /> Terbitkan Pesanan & Faktur Baru
            </>
          ) : (
            <>
              <CheckCircle2 className="mr-2 size-4" /> Buat Faktur Sekarang
            </>
          )}
        </Button>
      </div>
    </div>
  );
}
