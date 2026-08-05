"use client";

import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  FileText,
  History,
  Info,
  Layers,
  Loader2,
  MapPin,
  MessageCircle,
  Package,
  Palette,
  Phone,
  Printer,
  ReceiptText,
  Shirt,
  User,
} from "lucide-react";
import Link from "next/link";
import { use, useState } from "react";
import { toast } from "sonner";

import { AppImage } from "@/components/ui/app-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useInvoice } from "@/hooks/queries/use-invoice-queries";
import { usePermissions } from "@/hooks/use-permissions";
import { getImageUrl } from "@/lib/image-utils";
import { ApiClientError } from "@/services/api-client";
import type { InvoiceTemplateType } from "../_components/invoice-paper";
import { InvoicePreview } from "../_components/invoice-preview";
import { MarkPaidDialog } from "../_components/mark-paid-dialog";
import { PaymentDialog } from "../_components/payment-dialog";

interface InvoiceDetailPageProps {
  params: Promise<{ id: string }>;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
  }).format(amount);
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "-";
    return format(d, "dd MMMM yyyy", { locale: localeID });
  } catch {
    return "-";
  }
}

export default function InvoiceDetailPage({ params }: InvoiceDetailPageProps) {
  const { id } = use(params);

  const { data: invoice, isLoading, isError, error } = useInvoice(id);
  const [templateType, setTemplateType] =
    useState<InvoiceTemplateType>("invoice");
  const [sidebarTab, setSidebarTab] = useState<
    "financial" | "customer" | "production"
  >("financial");

  const [markPaidOpen, setMarkPaidOpen] = useState(false);
  const [paymentOpen, setPaymentOpen] = useState(false);

  const { hasPermission } = usePermissions();
  const canMarkPaid = hasPermission("invoice.mark-paid");

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-105 p-6 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4 animate-pulse">
          <ReceiptText className="size-7" />
        </div>
        <Loader2 className="size-6 animate-spin text-primary mb-2" />
        <h2 className="font-bold text-base text-foreground">
          Memuat Detail Faktur...
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Mengambil rincian transaksi, pembayaran DP, &amp; data spesifikasi
          pesanan.
        </p>
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="flex flex-col items-center justify-center min-h-105 p-6 text-center space-y-3">
        <div className="size-14 rounded-2xl bg-destructive/10 text-destructive grid place-items-center mb-2">
          <ReceiptText className="size-7" />
        </div>
        <h2 className="font-bold text-xl text-foreground">
          Faktur Tidak Ditemukan
        </h2>
        <p className="text-xs text-muted-foreground max-w-sm">
          {error instanceof ApiClientError
            ? error.message
            : "Data faktur dengan ID tersebut tidak tersedia di sistem."}
        </p>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="rounded-xl text-xs gap-1.5 mt-4"
        >
          <Link href="/dashboard/invoice">
            <ArrowLeft className="size-4" /> Kembali ke Daftar Faktur
          </Link>
        </Button>
      </div>
    );
  }

  const order = invoice.order;
  const customer = order?.customer;
  const items = order?.items || [];
  const payments = invoice.payments || [];
  const design = (order as any)?.design || null;
  const latestRevision = design?.revisions?.[0] || null;
  const rawMockupUrl =
    latestRevision?.filePngUrl ||
    latestRevision?.fileUrl ||
    latestRevision?.mockupUrl ||
    null;
  const designMockupUrl = getImageUrl(rawMockupUrl);

  const totalAmount = Number(order?.totalAmount ?? 0);
  const totalPaid =
    payments.length > 0
      ? payments.reduce((sum, p) => sum + Number(p.amount), 0)
      : invoice.status === "PAID"
        ? totalAmount
        : 0;
  const balanceDue = Math.max(totalAmount - totalPaid, 0);
  const paidPercentage =
    totalAmount > 0
      ? Math.min(Math.round((totalPaid / totalAmount) * 100), 100)
      : 0;
  const dpPercentage = order?.dpPercentage ?? 50;

  const isActionable =
    invoice.status !== "PAID" && invoice.status !== "CANCELLED";

  const handleCopyPublicDesignLink = () => {
    if (design?.publicToken) {
      const url = `${window.location.origin}/designs/public/${design.publicToken}`;
      navigator.clipboard.writeText(url);
      toast.success("Link pratinjau desain publik disalin ke clipboard!");
    } else {
      toast.error("Link pratinjau publik belum tersedia untuk pesanan ini.");
    }
  };

  const whatsappPhone = customer?.phone?.replace(/\D/g, "");
  const whatsappUrl = whatsappPhone ? `https://wa.me/${whatsappPhone}` : null;

  return (
    <div className="space-y-6 w-full pb-12 font-sans">
      {/* 1. HERO NAVIGATION & MINIMALIST HEADER BAR */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b pb-4">
        <div>
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-1 text-xs text-muted-foreground">
            <Link
              href="/dashboard"
              className="hover:text-foreground transition-colors"
            >
              Dashboard
            </Link>
            <span>/</span>
            <Link
              href="/dashboard/invoice"
              className="hover:text-foreground transition-colors"
            >
              Faktur &amp; Keuangan
            </Link>
            <span>/</span>
            <span className="font-mono text-foreground font-semibold">
              #{invoice.invoiceNumber}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-extrabold text-2xl lg:text-3xl tracking-tight text-foreground flex items-center gap-2.5">
              <ReceiptText className="size-7 text-primary" />
              Faktur #{invoice.invoiceNumber}
            </h1>

            {/* Status Badge */}
            <Badge
              variant="outline"
              className={`rounded-full px-3 py-0.5 text-xs font-bold gap-1 shadow-2xs ${
                invoice.status === "PAID"
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                  : invoice.status === "PARTIAL_PAID"
                    ? "border-blue-500/40 bg-blue-500/10 text-blue-600 dark:text-blue-400"
                    : invoice.status === "CANCELLED"
                      ? "border-rose-500/40 bg-rose-500/10 text-rose-600 dark:text-rose-400"
                      : "border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400"
              }`}
            >
              {invoice.status === "PAID" ? (
                <>
                  {" "}
                  <CheckCircle2 className="size-3.5" /> LUNAS{" "}
                </>
              ) : invoice.status === "PARTIAL_PAID" ? (
                <>
                  {" "}
                  <CreditCard className="size-3.5" /> SEBAGIAN (DP{" "}
                  {dpPercentage}%){" "}
                </>
              ) : invoice.status === "CANCELLED" ? (
                "BATAL"
              ) : (
                <>
                  {" "}
                  <Clock className="size-3.5" /> BELUM BAYAR{" "}
                </>
              )}
            </Badge>

            {order?.orderNumber && (
              <Badge
                variant="secondary"
                className="font-mono text-xs rounded-xl bg-muted px-2.5 py-0.5 font-semibold border"
              >
                SPK: {order.orderNumber}
              </Badge>
            )}
          </div>
        </div>

        {/* Minimalist Header Action Buttons */}
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => window.print()}
            className="h-9 rounded-xl text-xs font-semibold gap-1.5"
          >
            <Printer className="size-3.5 text-muted-foreground" /> Cetak (Print)
          </Button>

          {isActionable && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  className="h-9 rounded-xl text-xs font-semibold gap-1.5 shadow-2xs"
                >
                  <Banknote className="size-3.5" />
                  Aksi Transaksi
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 rounded-xl">
                <DropdownMenuLabel className="text-xs">
                  Kelola Pembayaran
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem
                  onClick={() => setPaymentOpen(true)}
                  className="cursor-pointer text-xs"
                >
                  <Banknote className="mr-2 size-4 text-muted-foreground" />
                  Catat Pembayaran / DP
                </DropdownMenuItem>

                {canMarkPaid && (
                  <DropdownMenuItem
                    onClick={() => setMarkPaidOpen(true)}
                    className="cursor-pointer text-xs"
                  >
                    <CheckCircle2 className="mr-2 size-4 text-muted-foreground" />
                    Tandai Lunas
                  </DropdownMenuItem>
                )}

                {design?.publicToken && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleCopyPublicDesignLink}
                      className="cursor-pointer text-xs"
                    >
                      <Copy className="mr-2 size-4 text-muted-foreground" />
                      Salin Link Review Customer
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      {/* 2. MINIMALIST INFO BANNER & TABS SELECTOR */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between rounded-2xl border bg-card p-3.5 shadow-2xs">
        <div className="flex items-start gap-3">
          <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground">
            <Info className="size-5" />
          </div>
          <div>
            <h3 className="font-bold text-xs text-foreground">
              Format Lembar Cetak Faktur &amp; SPK Produksi
            </h3>
            <p className="text-muted-foreground text-[11px] leading-relaxed">
              Ubah format pratinjau lembar faktur di bawah untuk komersial,
              skema DP, atau SPK pabrik.
            </p>
          </div>
        </div>

        <Tabs
          value={templateType}
          onValueChange={(val) => setTemplateType(val as InvoiceTemplateType)}
          className="w-full lg:w-auto shrink-0"
        >
          <TabsList className="grid w-full grid-cols-3 lg:w-auto h-9 p-1 bg-muted/60 border rounded-xl">
            <TabsTrigger
              value="invoice"
              className="text-xs font-semibold gap-1.5 px-3.5 rounded-lg"
            >
              <FileText className="size-3.5" /> Standard
            </TabsTrigger>
            <TabsTrigger
              value="payment"
              className="text-xs font-semibold gap-1.5 px-3.5 rounded-lg"
            >
              <CreditCard className="size-3.5" /> Skema DP
            </TabsTrigger>
            <TabsTrigger
              value="business"
              className="text-xs font-semibold gap-1.5 px-3.5 rounded-lg"
            >
              <Shirt className="size-3.5" /> SPK Produksi
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

      {/* 3. MAIN COMPREHENSIVE DUAL-PANEL LAYOUT */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT PANEL: Interactive High-Res Paper Viewer (7 Cols) */}
        <div className="lg:col-span-7 h-full min-h-145">
          <InvoicePreview invoice={invoice} templateType={templateType} />
        </div>

        {/* RIGHT PANEL: Modern Tabbed Sidebar Information Panels (5 Cols) */}
        <div className="lg:col-span-5 space-y-4">
          <Tabs
            value={sidebarTab}
            onValueChange={(v) => setSidebarTab(v as any)}
            className="w-full"
          >
            {/* Sidebar Navigation Tabs - Minimalist Monochrome Icons */}
            <TabsList className="grid w-full grid-cols-3 h-10 p-1 bg-muted/60 border rounded-2xl">
              <TabsTrigger
                value="financial"
                className="text-xs font-semibold gap-1.5 rounded-xl"
              >
                <CreditCard className="size-3.5 opacity-70" /> Finansial
              </TabsTrigger>
              <TabsTrigger
                value="customer"
                className="text-xs font-semibold gap-1.5 rounded-xl"
              >
                <User className="size-3.5 opacity-70" /> Pelanggan
              </TabsTrigger>
              <TabsTrigger
                value="production"
                className="text-xs font-semibold gap-1.5 rounded-xl"
              >
                <Shirt className="size-3.5 opacity-70" /> Produksi
              </TabsTrigger>
            </TabsList>

            {/* TAB 1: FINANCIAL & PAYMENT TIMELINE */}
            <TabsContent value="financial" className="space-y-4 mt-4">
              {/* Card Ringkasan Nominal & DP Meter */}
              <Card className="rounded-2xl border bg-card shadow-xs overflow-hidden">
                <CardHeader className="border-b bg-muted/30 px-5 flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <CreditCard className="size-4 text-primary" />
                    Status Pelunasan Tagihan
                  </CardTitle>
                  <span className="font-mono text-xs font-extrabold text-primary bg-primary/10 px-2.5 py-0.5 rounded-full border border-primary/20">
                    {paidPercentage}% LUNAS
                  </span>
                </CardHeader>

                <CardContent className="p-5 space-y-4 text-xs">
                  {/* Progress Gauge Bar */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-muted-foreground font-medium">
                      <span>Progres Pembayaran Masuk:</span>
                      <span className="font-mono font-bold text-foreground">
                        {formatRupiah(totalPaid)} / {formatRupiah(totalAmount)}
                      </span>
                    </div>
                    <div className="h-3 w-full bg-muted rounded-full overflow-hidden p-0.5 border">
                      <div
                        className="h-full bg-emerald-500 transition-all duration-500 rounded-full shadow-2xs"
                        style={{ width: `${paidPercentage}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-2 border-t text-xs">
                    <div className="rounded-xl border bg-muted/30 p-3">
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block mb-0.5">
                        Total Tagihan:
                      </span>
                      <span className="font-mono font-extrabold text-base text-foreground">
                        {formatRupiah(totalAmount)}
                      </span>
                    </div>

                    <div className="rounded-xl border bg-muted/30 p-3">
                      <span className="text-muted-foreground text-[10px] uppercase font-bold block mb-0.5">
                        Sisa Pelunasan:
                      </span>
                      <span
                        className={`font-mono font-extrabold text-base ${balanceDue > 0 ? "text-amber-600 dark:text-amber-400" : "text-emerald-600"}`}
                      >
                        {formatRupiah(balanceDue)}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Card Timeline Pembayaran */}
              <Card className="rounded-2xl border bg-card shadow-xs">
                <CardHeader className="border-b bg-muted/30 px-5 flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <History className="size-4 text-primary" />
                    Riwayat Transaksi Pembayaran ({payments.length})
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-5 text-xs">
                  {payments.length === 0 ? (
                    <div className="py-8 text-center text-muted-foreground space-y-2">
                      <Clock className="size-8 mx-auto text-muted-foreground/30" />
                      <p className="font-semibold text-foreground text-sm">
                        Belum Ada Transaksi Diterima
                      </p>
                      <p className="text-[11px] max-w-xs mx-auto">
                        Tekan tombol &quot;Catat Pembayaran / DP&quot; untuk
                        memasukkan termin pembayaran masuk dari pelanggan.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {payments.map((p, idx) => (
                        <div
                          key={p.id || idx}
                          className="rounded-xl border bg-muted/20 p-3.5 text-xs space-y-2 relative overflow-hidden"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-foreground flex items-center gap-1.5">
                              <CheckCircle2 className="size-4 text-emerald-600" />
                              {p.type === "DP"
                                ? `DP Uang Muka (${dpPercentage}%)`
                                : p.type === "FULL"
                                  ? "Pelunasan Full"
                                  : "Pembayaran Parsial"}
                            </span>
                            <span className="font-mono font-extrabold text-emerald-600 dark:text-emerald-400 text-sm">
                              + {formatRupiah(Number(p.amount))}
                            </span>
                          </div>

                          <div className="flex justify-between items-center text-[11px] text-muted-foreground pt-1.5 border-t border-border/40">
                            <span>
                              Metode:{" "}
                              <strong className="text-foreground uppercase">
                                {p.paymentMethod}
                              </strong>
                            </span>
                            <span>{formatDate(p.paidAt)}</span>
                          </div>
                          {p.notes && (
                            <p className="text-[11px] text-muted-foreground italic bg-background/60 p-2 rounded-lg">
                              Catatan: {p.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 2: CUSTOMER & ORDER ITEMS DETAILS */}
            <TabsContent value="customer" className="space-y-4 mt-4">
              {/* Card Customer Info */}
              <Card className="rounded-2xl border bg-card shadow-xs">
                <CardHeader className="border-b bg-muted/30 px-5 flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <User className="size-4 text-primary" />
                    Profil &amp; Kontak Pelanggan
                  </CardTitle>
                  {whatsappUrl && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="h-7 px-2 text-[11px] font-semibold text-emerald-600 border-emerald-500/30 hover:bg-emerald-500/10 gap-1 rounded-lg"
                    >
                      <a href={whatsappUrl} target="_blank" rel="noreferrer">
                        <MessageCircle className="size-3" /> Chat WA
                      </a>
                    </Button>
                  )}
                </CardHeader>

                <CardContent className="p-5 text-xs space-y-3">
                  <div className="flex justify-between border-b pb-2.5">
                    <span className="text-muted-foreground">
                      Nama Pelanggan:
                    </span>
                    <span className="font-bold text-foreground text-sm">
                      {customer?.name || "Pelanggan General"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b pb-2.5">
                    <span className="text-muted-foreground">
                      No. Telepon / WA:
                    </span>
                    <span className="font-mono font-bold text-foreground flex items-center gap-1">
                      <Phone className="size-3 text-primary" />
                      {customer?.phone || "-"}
                    </span>
                  </div>
                  {customer?.email && (
                    <div className="flex justify-between border-b pb-2.5">
                      <span className="text-muted-foreground">Email:</span>
                      <span className="font-medium text-foreground">
                        {customer.email}
                      </span>
                    </div>
                  )}
                  {customer?.address && (
                    <div className="space-y-1 pt-1">
                      <span className="text-muted-foreground font-semibold flex items-center gap-1 text-[11px]">
                        <MapPin className="size-3 text-primary" /> Alamat
                        Pengiriman:
                      </span>
                      <p className="font-medium text-foreground bg-muted/30 p-3 rounded-xl text-xs leading-relaxed border">
                        {customer.address}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Card Order Items Summary Table */}
              <Card className="rounded-2xl border bg-card shadow-xs">
                <CardHeader className="border-b bg-muted/30 px-5">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <Package className="size-4 text-primary" />
                    Rincian Item Pakaian ({items.length} Tipe)
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 text-xs">
                  <div className="rounded-xl border overflow-hidden">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-muted/60 text-muted-foreground font-semibold text-[10px] uppercase border-b">
                          <th className="py-2 px-3">Item</th>
                          <th className="py-2 px-2 text-center">Ukuran</th>
                          <th className="py-2 px-2 text-center">Qty</th>
                          <th className="py-2 px-3 text-right">Subtotal</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border/60">
                        {items.map((item, idx) => (
                          <tr
                            key={item.id || idx}
                            className="hover:bg-muted/20"
                          >
                            <td className="py-2.5 px-3 font-semibold text-foreground">
                              {item.product?.name || "Produk Konveksi"}
                            </td>
                            <td className="py-2.5 px-2 text-center font-mono font-medium">
                              {item.size}
                            </td>
                            <td className="py-2.5 px-2 text-center font-bold">
                              {item.quantity}
                            </td>
                            <td className="py-2.5 px-3 text-right font-mono font-bold text-foreground">
                              {formatRupiah(Number(item.subtotal))}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* TAB 3: PRODUCTION SPECS & DESIGN MOCKUP */}
            <TabsContent value="production" className="space-y-4 mt-4">
              {/* Card Spesifikasi Teknis Sablon & Garment */}
              <Card className="rounded-2xl border bg-card shadow-xs">
                <CardHeader className="border-b bg-muted/30 px-5">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <Shirt className="size-4 text-primary" />
                    Spesifikasi Teknis Sablon &amp; Bahan
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 text-xs space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div className="bg-muted/30 border p-3 rounded-xl space-y-0.5">
                      <span className="text-muted-foreground block text-[10px]">
                        Teknik Sablon:
                      </span>
                      <span className="font-bold text-foreground text-xs">
                        {order?.sablonTechnique || "Plastisol Premium"}
                      </span>
                    </div>
                    <div className="bg-muted/30 border p-3 rounded-xl space-y-0.5">
                      <span className="text-muted-foreground block text-[10px]">
                        Jumlah Warna Cetak:
                      </span>
                      <span className="font-bold text-foreground text-xs">
                        {order?.colorCount
                          ? `${order.colorCount} Warna`
                          : "Full Color"}
                      </span>
                    </div>
                    <div className="bg-muted/30 border p-3 rounded-xl space-y-0.5">
                      <span className="text-muted-foreground block text-[10px]">
                        Estimasi Produksi:
                      </span>
                      <span className="font-bold text-foreground text-xs">
                        {order?.estimatedProductionTime || "7 - 14 Hari"}
                      </span>
                    </div>
                    <div className="bg-muted/30 border p-3 rounded-xl space-y-0.5">
                      <span className="text-muted-foreground block text-[10px]">
                        Standar Bahan:
                      </span>
                      <span className="font-bold text-foreground text-xs">
                        {order?.materialStandard || "Cotton Combed 30s"}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Card Artwork & Mockup Desain */}
              <Card className="rounded-2xl border bg-card shadow-xs">
                <CardHeader className="border-b bg-muted/30 px-5 flex flex-row items-center justify-between">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                    <Palette className="size-4 text-primary" />
                    Mockup Visual Desain
                  </CardTitle>
                  <Button
                    asChild
                    variant="ghost"
                    size="sm"
                    className="h-7 text-[11px] font-semibold text-primary gap-1"
                  >
                    <Link href="/dashboard/designs">Studio Desain ↗</Link>
                  </Button>
                </CardHeader>

                <CardContent className="p-5 text-xs space-y-3">
                  {designMockupUrl ? (
                    <div className="rounded-xl border p-3 bg-neutral-950/5 dark:bg-neutral-950/40 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[11px] uppercase tracking-wider text-muted-foreground">
                          Rev #{latestRevision?.versionNumber ?? 1}
                        </span>
                        <Badge
                          variant="outline"
                          className={`text-[10px] font-bold ${
                            design?.status === "APPROVED"
                              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-600"
                              : "bg-blue-500/10 border-blue-500/30 text-blue-600"
                          }`}
                        >
                          {design?.status === "APPROVED"
                            ? "Disetujui ✓"
                            : "Menunggu Review"}
                        </Badge>
                      </div>

                      <AppImage
                        src={designMockupUrl}
                        alt="Mockup Desain"
                        className="h-full w-auto object-contain drop-shadow-md"
                        containerClassName="h-44 w-full bg-background rounded-xl p-3 border shadow-inner"
                      />

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleCopyPublicDesignLink}
                        className="w-full h-8 text-xs font-semibold rounded-lg gap-1.5 border-dashed"
                      >
                        <Copy className="size-3.5" /> Salin Link Review
                        Pelanggan
                      </Button>
                    </div>
                  ) : (
                    <div className="rounded-xl border p-6 bg-muted/20 text-center text-xs text-muted-foreground space-y-2">
                      <Layers className="size-8 mx-auto text-muted-foreground/30" />
                      <p className="font-semibold text-foreground">
                        Belum ada mockup terdaftar
                      </p>
                      <p className="text-[11px] max-w-xs mx-auto">
                        Buka Studio Desain untuk membuat draft &amp; mengunggah
                        berkas mockup sablon.
                      </p>
                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="h-8 rounded-xl text-xs font-semibold gap-1 mt-1"
                      >
                        <Link href="/dashboard/designs">
                          <Palette className="size-3.5" /> Buka Studio Desain
                        </Link>
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* MODAL DIALOGS FOR PAYMENT ACTIONS */}
      <MarkPaidDialog
        open={markPaidOpen}
        onOpenChange={setMarkPaidOpen}
        invoice={invoice}
      />
      <PaymentDialog
        open={paymentOpen}
        onOpenChange={setPaymentOpen}
        invoice={invoice}
      />
    </div>
  );
}
