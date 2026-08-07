import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";

import { useSystemSettings } from "@/hooks/queries/use-system-settings-queries";
import { getImageUrl } from "@/lib/image-utils";
import type { Invoice } from "@/types/entities/invoice.types";

import { INVOICE_PAPER_HEIGHT, INVOICE_PAPER_WIDTH, type InvoiceFormValues } from "./data";

export type InvoiceTemplateType = "invoice" | "payment" | "business";

interface InvoicePaperProps {
  invoice: Invoice | InvoiceFormValues;
  templateType?: InvoiceTemplateType;
}

function isBackendInvoice(inv: Invoice | InvoiceFormValues): inv is Invoice {
  return "invoiceNumber" in inv || "orderId" in inv;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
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

export function InvoicePaper({ invoice, templateType = "invoice" }: InvoicePaperProps) {
  const { data: systemSettings } = useSystemSettings();
  const isBackend = isBackendInvoice(invoice);

  // Dynamic system settings
  const companyName = systemSettings?.companyName || "ERP Konveksi Studio";
  const companyAddress = systemSettings?.address || "Jl. Industri Konveksi No. 88, Bandung";
  const companyPhone = systemSettings?.phone || "+62 812-3456-7890";
  const companyEmail = systemSettings?.email || "info@konveksistudio.id";
  const companyNpwp = systemSettings?.npwp || null;
  const bankName = systemSettings?.bankName || "Bank BCA";
  const bankAccountNo = systemSettings?.bankAccountNo || "123-456-7890";
  const bankAccountName = systemSettings?.bankAccountName || companyName;
  const defaultInvoiceNotes = systemSettings?.invoiceNotes || null;
  const logoUrl = systemSettings?.logoUrl ? getImageUrl(systemSettings.logoUrl) : null;

  // Normalize data fields
  const invoiceNumber = isBackend ? invoice.invoiceNumber : invoice.referenceNumber;
  const orderNumber = isBackend ? (invoice.order?.orderNumber ?? "-") : invoice.referenceNumber;
  const issuedDateStr = isBackend ? formatDate(invoice.issuedAt) : formatDate(invoice.issuedDate);
  const dueDateStr = isBackend ? formatDate(invoice.dueAt) : formatDate(invoice.paymentDueDate);
  const paidDateStr = isBackend ? formatDate(invoice.paidAt) : "-";
  const status = isBackend ? invoice.status : "UNPAID";
  const notes = isBackend ? invoice.notes : undefined;

  // Konveksi order specs
  const sablonTechnique = isBackend
    ? invoice.order?.sablonTechnique || "Plastisol Premium / DTF"
    : "Plastisol High Density";
  const colorCount = isBackend
    ? invoice.order?.colorCount
      ? `${invoice.order.colorCount} Warna`
      : "Full Color"
    : "3 Warna";
  const estimatedProductionTime = isBackend
    ? invoice.order?.estimatedProductionTime || "7 - 14 Hari Kerja"
    : "7 - 14 Hari Kerja";
  const materialStandard = isBackend
    ? invoice.order?.materialStandard || "Cotton Combed 30s Premium"
    : "Cotton Combed 30s Premium";
  const dpPercentage = isBackend ? (invoice.order?.dpPercentage ?? 50) : 50;
  const remainingPercentage = Math.max(0, 100 - dpPercentage);

  // Design mockup (only from backend)
  const design = isBackend ? ((invoice.order as any)?.design ?? null) : null;
  const latestRevision = design?.revisions?.[0] ?? null;
  const rawMockupUrl = latestRevision?.filePngUrl || latestRevision?.fileUrl || latestRevision?.mockupUrl || null;
  const designMockupUrl = getImageUrl(rawMockupUrl);
  const designStatus = design?.status ?? null;

  // Customer (Bill To)
  const customerName = isBackend ? (invoice.order?.customer?.name ?? "Pelanggan General") : invoice.to.name;
  const customerPhone = isBackend ? (invoice.order?.customer?.phone ?? "") : "";
  const customerEmail = isBackend ? (invoice.order?.customer?.email ?? "") : invoice.to.email;
  const customerAddress = isBackend ? (invoice.order?.customer?.address ?? "") : invoice.to.addressLines.join(", ");
  const customerNpwp = isBackend ? (invoice.order?.customer?.npwp ?? "") : invoice.to.taxId;

  // Line items
  const items = isBackend
    ? (invoice.order?.items ?? []).map((item, idx) => ({
        id: item.id || String(idx),
        description: item.product?.name ?? "Produk Konveksi",
        size: item.size ?? "M",
        notes: item.notes ?? null,
        quantity: item.quantity,
        unit: item.product?.unit ?? "pcs",
        unitPrice: Number(item.unitPrice),
        lineTotal: Number(item.subtotal),
      }))
    : (invoice.items ?? []).map((item, idx) => ({
        id: item.id || String(idx),
        description: item.description,
        size: "M",
        notes: null,
        quantity: item.quantity,
        unit: "pcs",
        unitPrice: item.unitPrice,
        lineTotal: item.quantity * item.unitPrice,
      }));

  // Financial totals
  const totalAmount = isBackend
    ? Number(invoice.order?.totalAmount ?? items.reduce((acc, i) => acc + i.lineTotal, 0))
    : items.reduce((acc, i) => acc + i.lineTotal, 0);

  const totalPaid = isBackend
    ? invoice.payments && invoice.payments.length > 0
      ? invoice.payments.reduce((sum, p) => sum + Number(p.amount), 0)
      : status === "PAID"
        ? totalAmount
        : 0
    : status === "PAID"
      ? totalAmount
      : 0;

  const balanceDue = Math.max(totalAmount - totalPaid, 0);

  // Status Badge Label & Colors
  const statusConfig = {
    PAID: { label: "LUNAS", bg: "bg-emerald-600", text: "text-white" },
    PARTIAL_PAID: { label: "SEBAGIAN", bg: "bg-blue-600", text: "text-white" },
    UNPAID: { label: "BELUM BAYAR", bg: "bg-amber-500", text: "text-white" },
    CANCELLED: { label: "BATAL", bg: "bg-rose-600", text: "text-white" },
  }[status] || { label: status, bg: "bg-neutral-600", text: "text-white" };

  return (
    <article
      style={{ width: INVOICE_PAPER_WIDTH, minHeight: INVOICE_PAPER_HEIGHT }}
      data-print-paper
      className="relative flex flex-col justify-between bg-white p-10 font-sans text-neutral-900 shadow-sm border border-neutral-200"
    >
      {/* Top Header section */}
      <header className="flex flex-col gap-6 border-b border-neutral-200 pb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={companyName}
                className="size-12 object-contain rounded-xl border border-neutral-100"
              />
            ) : (
              <div className="flex size-12 items-center justify-center rounded-xl bg-neutral-900 text-white font-bold text-xl">
                {companyName.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <h1 className="font-bold text-xl uppercase tracking-wider text-neutral-900">{companyName}</h1>
              <p className="text-xs text-neutral-500 font-medium">
                {companyEmail ? `Kontak: ${companyEmail}` : "Solusi Industri & Produksi Konveksi Terpadu"}
              </p>
            </div>
          </div>

          <div className="flex flex-col items-end gap-1.5">
            <div className="flex items-center gap-2">
              <h2 className="font-black text-3xl uppercase tracking-widest text-neutral-800">FAKTUR</h2>
              {templateType !== "invoice" && (
                <span className="rounded bg-neutral-100 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-neutral-600 border border-neutral-300">
                  {templateType === "payment" ? "Modul Pembayaran" : "Modul Produksi"}
                </span>
              )}
            </div>
            <span
              className={`inline-block rounded-md px-3 py-1 text-xs font-bold uppercase tracking-wider ${statusConfig.bg} ${statusConfig.text}`}
            >
              {statusConfig.label}
            </span>
          </div>
        </div>

        {/* Invoice Info Grid */}
        <div className="grid grid-cols-2 gap-8 text-xs leading-relaxed">
          <div className="space-y-1 bg-neutral-50 p-3 rounded-lg border border-neutral-100">
            <p className="flex justify-between">
              <span className="text-neutral-500 font-medium">No. Faktur:</span>
              <span className="font-mono font-semibold text-neutral-900">{invoiceNumber}</span>
            </p>
            {orderNumber && (
              <p className="flex justify-between">
                <span className="text-neutral-500 font-medium">No. Order:</span>
                <span className="font-mono font-semibold text-neutral-900">{orderNumber}</span>
              </p>
            )}
            <p className="flex justify-between">
              <span className="text-neutral-500 font-medium">Tanggal Terbit:</span>
              <span className="font-semibold text-neutral-900">{issuedDateStr}</span>
            </p>
            {dueDateStr !== "-" && (
              <p className="flex justify-between">
                <span className="text-neutral-500 font-medium">Jatuh Tempo:</span>
                <span className="font-semibold text-neutral-900">{dueDateStr}</span>
              </p>
            )}
            {paidDateStr !== "-" && (
              <p className="flex justify-between">
                <span className="text-neutral-500 font-medium">Tgl Pelunasan:</span>
                <span className="font-semibold text-emerald-700">{paidDateStr}</span>
              </p>
            )}
          </div>

          <div className="space-y-1 bg-neutral-50 p-3 rounded-lg border border-neutral-100">
            <p className="font-semibold uppercase text-neutral-700 border-b border-neutral-200 pb-1 mb-1">
              Rekening Resmi Pembayaran
            </p>
            <p className="text-neutral-700">
              <span className="font-semibold">{bankName}:</span> {bankAccountNo}
            </p>
            <p className="text-neutral-500 text-[11px]">a.n. {bankAccountName}</p>
          </div>
        </div>

        {/* Addresses Grid */}
        <div className="grid grid-cols-2 gap-8 text-xs leading-relaxed">
          <div className="border-l-2 border-neutral-900 pl-3">
            <p className="mb-1 font-bold text-xs uppercase tracking-wider text-neutral-900">
              Diterbitkan Oleh (Penyedia)
            </p>
            <p className="font-semibold text-neutral-800">{companyName}</p>
            <p className="text-neutral-600">{companyAddress}</p>
            <p className="text-neutral-600">Telp: {companyPhone}</p>
            {companyEmail && <p className="text-neutral-600">Email: {companyEmail}</p>}
            {companyNpwp && <p className="text-neutral-500 text-[11px]">NPWP: {companyNpwp}</p>}
          </div>

          <div className="border-l-2 border-primary pl-3">
            <p className="mb-1 font-bold text-xs uppercase tracking-wider text-neutral-900">
              Tagihan Kepada (Pelanggan)
            </p>
            <p className="font-semibold text-neutral-900 text-sm">{customerName}</p>
            {customerAddress && <p className="text-neutral-600">{customerAddress}</p>}
            {customerPhone && <p className="text-neutral-600">Telp: {customerPhone}</p>}
            {customerEmail && <p className="text-neutral-600">Email: {customerEmail}</p>}
            {customerNpwp && <p className="text-neutral-500 text-[11px]">NPWP: {customerNpwp}</p>}
          </div>
        </div>
      </header>

      {/* RENDER DYNAMIC TEMPLATE CONTENT BASED ON TABS */}
      <div className="my-6 flex-1">
        {/* TEMPLATE 1: STANDARD INVOICE */}
        {templateType === "invoice" && (
          <div>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-neutral-900 text-white font-semibold uppercase text-[11px] tracking-wider">
                  <th className="py-2.5 px-3 rounded-l-md w-10 text-center">No</th>
                  <th className="py-2.5 px-3">Deskripsi Produk</th>
                  <th className="py-2.5 px-3 text-center">Ukuran</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Harga Satuan</th>
                  <th className="py-2.5 px-3 rounded-r-md text-right">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {items.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-6 text-center text-neutral-400">
                      Tidak ada rincian barang.
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => (
                    <tr key={item.id} className="hover:bg-neutral-50/50">
                      <td className="py-3 px-3 text-center text-neutral-500 font-mono">{idx + 1}</td>
                      <td className="py-3 px-3">
                        <span className="font-semibold text-neutral-900 block">{item.description}</span>
                        {item.notes && <span className="text-[11px] text-neutral-500 block">{item.notes}</span>}
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-medium text-neutral-700">
                        {item.size || "-"}
                      </td>
                      <td className="py-3 px-3 text-center font-semibold text-neutral-800">
                        {item.quantity} {item.unit}
                      </td>
                      <td className="py-3 px-3 text-right font-mono text-neutral-700">
                        {formatRupiah(item.unitPrice)}
                      </td>
                      <td className="py-3 px-3 text-right font-mono font-semibold text-neutral-900">
                        {formatRupiah(item.lineTotal)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>

            {/* Totals and Summary */}
            <div className="mt-6 grid grid-cols-2 gap-8 items-start">
              <div>
                {notes && (
                  <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-3 text-xs">
                    <p className="font-semibold text-neutral-700 mb-1 uppercase tracking-wider text-[10px]">
                      Catatan / Ketentuan:
                    </p>
                    <p className="text-neutral-600 whitespace-pre-line">{notes}</p>
                  </div>
                )}
              </div>

              <div className="bg-neutral-50 border border-neutral-200 rounded-lg p-4 text-xs space-y-2">
                <div className="flex justify-between items-center text-neutral-600">
                  <span>Subtotal Produk:</span>
                  <span className="font-mono font-semibold text-neutral-900">{formatRupiah(totalAmount)}</span>
                </div>
                <div className="flex justify-between items-center text-neutral-600">
                  <span>Total Tagihan:</span>
                  <span className="font-mono font-semibold text-neutral-900">{formatRupiah(totalAmount)}</span>
                </div>

                {totalPaid > 0 && (
                  <div className="flex justify-between items-center text-emerald-700 font-medium pt-1 border-t border-neutral-200">
                    <span>Pembayaran Diterima:</span>
                    <span className="font-mono font-semibold">- {formatRupiah(totalPaid)}</span>
                  </div>
                )}

                <div className="flex justify-between items-center text-sm font-bold text-neutral-900 border-t-2 border-neutral-900 pt-2 mt-2">
                  <span>SISA PEMBAYARAN:</span>
                  <span className="font-mono text-base text-neutral-900">{formatRupiah(balanceDue)}</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATE 2: PAYMENT & DP TRACKING INVOICE */}
        {templateType === "payment" && (
          <div className="space-y-6">
            {/* Visual Payment Status Bar */}
            <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 text-xs space-y-2">
              <div className="flex items-center justify-between font-semibold">
                <span className="text-neutral-700 uppercase tracking-wider text-[11px]">
                  Status Pelunasan Tagihan ({paidPercentage}%)
                </span>
                <span className="font-mono text-neutral-900">
                  Terbayar: {formatRupiah(totalPaid)} / Total: {formatRupiah(totalAmount)}
                </span>
              </div>
              <div className="h-3 w-full bg-neutral-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-600 transition-all duration-300"
                  style={{ width: `${paidPercentage}%` }}
                />
              </div>
            </div>

            {/* Payment Schedule Table */}
            <div>
              <p className="font-bold text-xs uppercase tracking-wider text-neutral-900 mb-2">
                Jadwal & Skema Pembayaran Konveksi
              </p>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-neutral-900 text-white font-semibold uppercase text-[11px]">
                    <th className="py-2.5 px-3 rounded-l-md">Tahap Pembayaran</th>
                    <th className="py-2.5 px-3">Persentase</th>
                    <th className="py-2.5 px-3 text-right">Jumlah Nominal</th>
                    <th className="py-2.5 px-3 rounded-r-md text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200">
                  <tr>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-neutral-900 block">Uang Muka / DP {dpPercentage}%</span>
                      <span className="text-[11px] text-neutral-500">Syarat sebelum masuk antrean produksi</span>
                    </td>
                    <td className="py-3 px-3 font-mono">{dpPercentage}%</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-neutral-900">
                      {formatRupiah(totalAmount * (dpPercentage / 100))}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded ${
                          totalPaid >= totalAmount * (dpPercentage / 100)
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-amber-100 text-amber-800"
                        }`}
                      >
                        {totalPaid >= totalAmount * (dpPercentage / 100) ? "LUNAS" : "BELUM BAYAR"}
                      </span>
                    </td>
                  </tr>
                  <tr>
                    <td className="py-3 px-3">
                      <span className="font-semibold text-neutral-900 block">
                        Pelunasan Sisa {remainingPercentage}%
                      </span>
                      <span className="text-[11px] text-neutral-500">Saat pesanan selesai QC & siap kirim</span>
                    </td>
                    <td className="py-3 px-3 font-mono">{remainingPercentage}%</td>
                    <td className="py-3 px-3 text-right font-mono font-semibold text-neutral-900">
                      {formatRupiah(totalAmount * (remainingPercentage / 100))}
                    </td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] font-bold rounded ${
                          totalPaid >= totalAmount
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-neutral-100 text-neutral-700"
                        }`}
                      >
                        {totalPaid >= totalAmount ? "LUNAS" : "TERTUNDA"}
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Transfer Instructions */}
            <div className="grid grid-cols-2 gap-6 bg-blue-50/50 border border-blue-200 rounded-xl p-4 text-xs">
              <div>
                <p className="font-bold text-blue-900 uppercase text-[11px] mb-1">Konfirmasi Pembayaran Instant</p>
                <p className="text-blue-800 leading-relaxed">
                  Harap kirimkan bukti transfer melalui WhatsApp Support:
                  <span className="font-semibold block font-mono mt-1">+62 812-3456-7890</span>
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-blue-900 uppercase text-[11px] mb-1">QRIS / E-Wallet</p>
                <p className="text-blue-800">Mendukung Gopay, OVO, Dana, ShopeePay & QRIS Semua Bank</p>
              </div>
            </div>
          </div>
        )}

        {/* TEMPLATE 3: BUSINESS & PRODUCTION SPECS INVOICE */}
        {templateType === "business" && (
          <div className="space-y-6">
            {/* Konveksi Production Specs Card */}
            <div className="bg-neutral-900 text-white rounded-xl p-4 text-xs space-y-3">
              <p className="font-bold text-xs uppercase tracking-wider text-amber-400 border-b border-neutral-700 pb-1.5">
                Spesifikasi Teknis Produksi Konveksi
              </p>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-neutral-400">Teknik Sablon / Cetak:</p>
                  <p className="font-semibold text-white">{sablonTechnique}</p>
                </div>
                <div>
                  <p className="text-neutral-400">Jumlah Warna Cetak:</p>
                  <p className="font-semibold text-white">{colorCount}</p>
                </div>
                <div>
                  <p className="text-neutral-400">Estimasi Waktu Produksi:</p>
                  <p className="font-semibold text-white">{estimatedProductionTime}</p>
                </div>
                <div>
                  <p className="text-neutral-400">Standar Bahan Baku:</p>
                  <p className="font-semibold text-white">{materialStandard}</p>
                </div>
              </div>
            </div>

            {/* Size Breakdown Matrix */}
            <div>
              <p className="font-bold text-xs uppercase tracking-wider text-neutral-900 mb-2">
                Matrix Ukuran Pakaian (Size Matrix)
              </p>
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-neutral-100 text-neutral-800 font-semibold uppercase text-[11px] border border-neutral-300">
                    <th className="py-2 px-3">Produk</th>
                    <th className="py-2 px-2 text-center">S</th>
                    <th className="py-2 px-2 text-center">M</th>
                    <th className="py-2 px-2 text-center">L</th>
                    <th className="py-2 px-2 text-center">XL</th>
                    <th className="py-2 px-2 text-center">XXL</th>
                    <th className="py-2 px-3 text-right">Total Qty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-200 border-x border-b border-neutral-200">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="py-2.5 px-3 font-semibold text-neutral-900">{item.description}</td>
                      <td className="py-2.5 px-2 text-center font-mono text-neutral-600">
                        {item.size === "S" ? item.quantity : "-"}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-neutral-600">
                        {item.size === "M" ? item.quantity : "-"}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-neutral-600">
                        {item.size === "L" ? item.quantity : "-"}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-neutral-600">
                        {item.size === "XL" ? item.quantity : "-"}
                      </td>
                      <td className="py-2.5 px-2 text-center font-mono text-neutral-600">
                        {item.size === "XXL" ? item.quantity : "-"}
                      </td>
                      <td className="py-2.5 px-3 text-right font-mono font-bold text-neutral-900">
                        {item.quantity} {item.unit}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Design Mockup Preview Section */}
            <div>
              <p className="font-bold text-xs uppercase tracking-wider text-neutral-900 mb-2 flex items-center gap-1.5">
                <span>🎨</span> Pratinjau Desain Sablon / Mockup
              </p>
              <div className="border border-neutral-200 rounded-xl overflow-hidden">
                {designMockupUrl ? (
                  <div className="flex gap-0">
                    {/* Mockup Image */}
                    <div className="flex-1 bg-neutral-50 flex items-center justify-center p-4">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={designMockupUrl}
                        alt="Mockup Desain"
                        className="max-h-52 w-auto object-contain rounded"
                        onError={(e) => {
                          (e.target as HTMLImageElement).style.display = "none";
                        }}
                      />
                    </div>
                    {/* Design Info */}
                    <div className="w-48 shrink-0 bg-neutral-900 text-white p-4 text-xs space-y-2">
                      <p className="font-bold text-amber-400 uppercase text-[10px] tracking-wider border-b border-neutral-700 pb-1.5">
                        Info Desain
                      </p>
                      <div>
                        <p className="text-neutral-400 text-[10px]">Status Desain:</p>
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold mt-0.5 ${
                            designStatus === "APPROVED"
                              ? "bg-emerald-600 text-white"
                              : designStatus === "REVISION_REQUESTED"
                                ? "bg-red-600 text-white"
                                : "bg-amber-500 text-white"
                          }`}
                        >
                          {designStatusLabel[designStatus] || designStatus || "-"}
                        </span>
                      </div>
                      <div>
                        <p className="text-neutral-400 text-[10px]">Versi File:</p>
                        <p className="font-semibold text-white">v{latestRevision?.versionNumber ?? 1}</p>
                      </div>
                      {designStatus === "APPROVED" && (
                        <div className="mt-1 pt-1 border-t border-neutral-700">
                          <p className="text-emerald-400 text-[10px] font-semibold">
                            ✓ Desain disetujui pelanggan. Siap produksi.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-neutral-50 p-6 text-center text-xs text-neutral-400 space-y-1">
                    <p className="text-2xl">🖼️</p>
                    {design ? (
                      <>
                        <p className="font-semibold text-neutral-600">Desain terdaftar, menunggu upload mockup.</p>
                        <p>Tim desain belum mengunggah file pratinjau mockup.</p>
                      </>
                    ) : (
                      <>
                        <p className="font-semibold text-neutral-600">Belum ada desain untuk pesanan ini.</p>
                        <p>Buka menu Desain untuk membuat &amp; upload file desain.</p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Production Terms */}
            <div className="bg-amber-50/60 border border-amber-200 rounded-xl p-3.5 text-xs text-amber-900 space-y-1">
              <p className="font-bold text-[11px] uppercase tracking-wider">
                Syarat & Ketentuan Garansi Produksi Konveksi:
              </p>
              {notes || defaultInvoiceNotes ? (
                <p className="text-[11px] leading-relaxed whitespace-pre-line">{notes || defaultInvoiceNotes}</p>
              ) : (
                <ul className="list-disc pl-4 space-y-0.5 text-[11px]">
                  <li>Garansi ganti baru untuk cacat jahitan/sablon selama 7 hari sejak barang diterima.</li>
                  <li>Toleransi perbedaan ukuran ±1.5 cm sesuai standar industri garment.</li>
                </ul>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Footer & Signatures */}
      <footer className="pt-6 border-t border-neutral-200 text-xs text-neutral-500">
        <div className="grid grid-cols-2 gap-8 items-end mb-4">
          <div>
            <p className="font-semibold text-neutral-700 mb-1">Terima Kasih Atas Kepercayaan Anda.</p>
            <p className="text-[11px] leading-relaxed">
              Faktur ini sah dan diterbitkan secara digital oleh sistem {companyName}.
            </p>
          </div>

          <div className="text-center space-y-12">
            <p className="font-semibold text-neutral-700">Hormat Kami,</p>
            <div className="border-b border-neutral-400 w-40 mx-auto" />
            <p className="font-medium text-neutral-800">( Admin {companyName} )</p>
          </div>
        </div>
      </footer>
    </article>
  );
}
