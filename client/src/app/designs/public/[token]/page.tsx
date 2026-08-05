"use client";

import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import {
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquare,
  Package,
  Palette,
  RotateCcw,
  ShieldCheck,
  Shirt,
  Sparkles,
  User
} from "lucide-react";
import { use, useState } from "react";
import { toast } from "sonner";

import { AppImage } from "@/components/ui/app-image";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import {
  useApproveDesignPublic,
  useDesignPublic,
  useRequestRevisionDesignPublic,
} from "@/hooks/queries/use-design-queries";
import { ApiClientError } from "@/services/api-client";

interface CustomerReviewPageProps {
  params: Promise<{ token: string }>;
}

function formatDate(dateStr?: string | null): string {
  if (!dateStr) return "-";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "-";
    return format(d, "dd MMMM yyyy, HH:mm", { locale: localeID });
  } catch {
    return "-";
  }
}

export default function CustomerReviewPage({
  params,
}: CustomerReviewPageProps) {
  const { token } = use(params);

  const { data: design, isLoading, isError, error } = useDesignPublic(token);
  const approveMutation = useApproveDesignPublic();
  const revisionMutation = useRequestRevisionDesignPublic();

  const [activeRevisionIndex, setActiveRevisionIndex] = useState<number>(0);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [revisionDialogOpen, setRevisionDialogOpen] = useState(false);
  const [approvalNotes, setApprovalNotes] = useState("");
  const [revisionNotes, setRevisionNotes] = useState("");

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4 animate-pulse">
          <Palette className="size-7" />
        </div>
        <Loader2 className="size-6 animate-spin text-primary mb-2" />
        <h2 className="font-bold text-lg text-foreground">
          Memuat Pratinjau Desain...
        </h2>
        <p className="text-xs text-muted-foreground mt-1">
          Mengambil berkas artwork &amp; spesifikasi pesanan Anda.
        </p>
      </div>
    );
  }

  if (isError || !design) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
        <div className="flex size-14 items-center justify-center rounded-2xl bg-destructive/10 text-destructive mb-4">
          <Sparkles className="size-7" />
        </div>
        <h2 className="font-bold text-xl text-foreground">
          Link Review Tidak Ditemukan
        </h2>
        <p className="text-xs text-muted-foreground max-w-md mt-1 mb-6">
          {error instanceof ApiClientError
            ? error.message
            : "Tautan pratinjau desain yang Anda buka tidak valid atau telah kadaluarsa."}
        </p>
      </div>
    );
  }

  const revisions = design.revisions || [];
  const currentRevision = revisions[activeRevisionIndex] || revisions[0];
  const mockupUrl =
    currentRevision?.filePngUrl ||
    currentRevision?.fileUrl ||
    currentRevision?.mockupUrl ||
    null;
  const isApproved = design.status === "APPROVED";
  const isRevisionRequested = design.status === "REVISION_REQUESTED";

  const handleApproveSubmit = () => {
    approveMutation.mutate(
      { token, notes: approvalNotes || undefined },
      {
        onSuccess: () => {
          toast.success("Terima kasih! Desain telah Anda setujui.");
          setApproveDialogOpen(false);
          setApprovalNotes("");
        },
        onError: (err) => {
          if (err instanceof ApiClientError) {
            toast.error(err.message || "Gagal menyetujui desain.");
          } else {
            toast.error("Terjadi kesalahan saat menyetujui desain.");
          }
        },
      },
    );
  };

  const handleRevisionSubmit = () => {
    if (!revisionNotes.trim()) {
      toast.error("Silakan tuliskan catatan revisi yang Anda inginkan.");
      return;
    }

    revisionMutation.mutate(
      { token, notes: revisionNotes },
      {
        onSuccess: () => {
          toast.success(
            "Catatan revisi berhasil dikirim ke tim desainer kami.",
          );
          setRevisionDialogOpen(false);
          setRevisionNotes("");
        },
        onError: (err) => {
          if (err instanceof ApiClientError) {
            toast.error(err.message || "Gagal mengirim catatan revisi.");
          } else {
            toast.error("Terjadi kesalahan saat mengirim catatan revisi.");
          }
        },
      },
    );
  };

  return (
    <div className="min-h-screen bg-muted/20 text-foreground flex flex-col font-sans selection:bg-primary selection:text-primary-foreground">
      {/* 1. TOP NAVBAR */}
      <header className="sticky top-0 z-30 border-b bg-background/80 backdrop-blur-md px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-xl bg-primary text-primary-foreground font-black text-lg shadow-sm">
            K
          </div>
          <div>
            <h1 className="font-extrabold text-base lg:text-lg leading-tight tracking-tight">
              ERP Konveksi Studio
            </h1>
            <p className="text-[11px] text-muted-foreground font-medium">
              Portal Persetujuan Desain Sablon &amp; Garment Pelanggan
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isApproved ? (
            <Badge className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-1 gap-1.5 rounded-full shadow-xs">
              <CheckCircle2 className="size-3.5" /> DISATUJUI (ACC)
            </Badge>
          ) : isRevisionRequested ? (
            <Badge className="bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs px-3 py-1 gap-1.5 rounded-full shadow-xs">
              <RotateCcw className="size-3.5" /> REVISI DIMINTA
            </Badge>
          ) : (
            <Badge className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-3 py-1 gap-1.5 rounded-full shadow-xs animate-pulse">
              <Clock className="size-3.5" /> MENUNGGU VERIFIKASI
            </Badge>
          )}
        </div>
      </header>

      {/* 2. MAIN BODY */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        {/* Banner Alert Decision Status */}
        {isApproved && (
          <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-emerald-900 dark:text-emerald-300 flex items-center gap-3 shadow-xs">
            <ShieldCheck className="size-6 text-emerald-600 shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-sm">
                Desain Ini Telah Disetujui (ACC)
              </p>
              <p className="opacity-90">
                Pesanan Anda telah dijadwalkan untuk proses cetak sablon &amp;
                pembuatan bahan di pabrik konveksi.
              </p>
            </div>
          </div>
        )}

        {isRevisionRequested && (
          <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-rose-900 dark:text-rose-300 flex items-center gap-3 shadow-xs">
            <RotateCcw className="size-6 text-rose-600 shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-sm">Catatan Revisi Terkirim</p>
              <p className="opacity-90">
                Tim desainer kami sedang memproses permintaan revisi Anda. Anda
                akan menerima pembaruan berkas segera.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT: Mockup Interactive Showcase (7 cols) */}
          <div className="lg:col-span-7 space-y-4">
            <Card className="rounded-2xl border bg-card overflow-hidden shadow-sm">
              <CardHeader className="border-b bg-muted/30 px-5 py-3.5 flex flex-row items-center justify-between">
                <div className="flex items-center gap-2">
                  <Shirt className="size-4 text-primary" />
                  <CardTitle className="text-xs font-bold uppercase tracking-wider">
                    Pratinjau Mockup Pakaian (Versi #
                    {currentRevision?.versionNumber ??
                      currentRevision?.revisionNumber ??
                      1}
                    )
                  </CardTitle>
                </div>
                {revisions.length > 1 && (
                  <span className="text-[11px] font-medium text-muted-foreground">
                    {activeRevisionIndex + 1} dari {revisions.length} versi
                  </span>
                )}
              </CardHeader>

              <CardContent className="p-6 flex flex-col items-center justify-center min-h-95 sm:min-h-[460px] bg-neutral-950/5 dark:bg-neutral-950/40 relative">
                <AppImage
                  src={mockupUrl}
                  alt={design.title || "Pratinjau Mockup"}
                  className="max-h-[420px] w-auto object-contain drop-shadow-xl rounded-lg transition-all duration-300"
                  containerClassName="w-full flex items-center justify-center min-h-[340px]"
                  fallbackText="Tim desainer kami sedang menyiapkan mockup visual untuk pesanan Anda."
                />
              </CardContent>

              {/* Version History Selector Tabs */}
              {revisions.length > 1 && (
                <div className="border-t bg-muted/20 p-3 flex items-center gap-2 overflow-x-auto">
                  <span className="text-[11px] font-semibold text-muted-foreground shrink-0 px-2">
                    Riwayat Versi:
                  </span>
                  {revisions.map((rev, idx) => (
                    <button
                      key={rev.id}
                      type="button"
                      onClick={() => setActiveRevisionIndex(idx)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all shrink-0 ${
                        activeRevisionIndex === idx
                          ? "bg-primary text-primary-foreground shadow-xs"
                          : "bg-background border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      Versi #
                      {rev.versionNumber ?? rev.revisionNumber ?? idx + 1}
                    </button>
                  ))}
                </div>
              )}
            </Card>
          </div>

          {/* RIGHT: Order Info & Approval Actions (5 cols) */}
          <div className="lg:col-span-5 space-y-5">
            {/* Customer & Order Details Card */}
            <Card className="rounded-2xl border bg-card shadow-sm overflow-hidden">
              <CardHeader className="border-b bg-muted/30 px-5 py-3.5">
                <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-2">
                  <Package className="size-4 text-primary" />
                  Rincian Pesanan Konveksi
                </CardTitle>
              </CardHeader>
              <CardContent className="p-5 text-xs space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <span className="text-[11px] text-muted-foreground block">
                      Nomor SPK Pesanan:
                    </span>
                    <span className="font-mono font-bold text-sm text-foreground">
                      {design.order?.orderNumber || "ORD-SPEC"}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-[11px] text-muted-foreground block">
                      Pelanggan:
                    </span>
                    <span className="font-bold text-foreground flex items-center gap-1">
                      <User className="size-3 text-primary" />
                      {design.order?.customer?.name || "Pelanggan General"}
                    </span>
                  </div>
                </div>

                {/* Technical Production Specs */}
                <div className="rounded-xl border bg-muted/20 p-3.5 space-y-2 text-xs">
                  <p className="font-bold text-[11px] uppercase tracking-wider text-muted-foreground border-b pb-1">
                    Spesifikasi Sablon &amp; Garment:
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <span className="text-muted-foreground block text-[10px]">
                        Teknik Sablon:
                      </span>
                      <span className="font-semibold text-foreground">
                        {design.order?.sablonTechnique ||
                          "Plastisol Premium / DTF"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">
                        Jumlah Warna:
                      </span>
                      <span className="font-semibold text-foreground">
                        {design.order?.colorCount
                          ? `${design.order.colorCount} Warna`
                          : "Full Color"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">
                        Estimasi Produksi:
                      </span>
                      <span className="font-semibold text-foreground">
                        {design.order?.estimatedProductionTime ||
                          "7 - 14 Hari Kerja"}
                      </span>
                    </div>
                    <div>
                      <span className="text-muted-foreground block text-[10px]">
                        Standar Bahan:
                      </span>
                      <span className="font-semibold text-foreground">
                        {design.order?.materialStandard ||
                          "Cotton Combed 30s Premium"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Notes from Designer */}
                {currentRevision?.notes && (
                  <div className="rounded-xl border bg-amber-500/10 border-amber-500/20 p-3 text-amber-900 dark:text-amber-200">
                    <p className="font-bold text-[10px] uppercase tracking-wider mb-1">
                      Catatan Desainer:
                    </p>
                    <p className="text-xs leading-relaxed">
                      {currentRevision.notes}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* ACTION DECISION CARD FOR CUSTOMER */}
            {!isApproved && (
              <Card className="rounded-2xl border border-primary/20 bg-linear-to-b from-card via-card to-primary/5 shadow-md overflow-hidden">
                <CardHeader className="border-b bg-muted/40 px-5 py-3.5">
                  <CardTitle className="text-xs font-bold uppercase tracking-wider flex items-center gap-2 text-foreground">
                    <Sparkles className="size-4 text-primary" />
                    Konfirmasi &amp; Keputusan Desain
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-5 text-xs space-y-3.5">
                  <p className="text-muted-foreground leading-relaxed">
                    Harap periksa posisi logo, detail warna, dan tata letak
                    sablon dengan seksama sebelum menyetujui.
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setRevisionDialogOpen(true)}
                      className="h-11 rounded-xl text-xs font-bold gap-2 border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 hover:border-rose-500/50"
                    >
                      <MessageSquare className="size-4" /> Minta Revisi
                    </Button>

                    <Button
                      type="button"
                      onClick={() => setApproveDialogOpen(true)}
                      className="h-11 rounded-xl text-xs font-bold gap-2 bg-emerald-600 text-white hover:bg-emerald-700 shadow-md"
                    >
                      <CheckCircle2 className="size-4" /> Setujui Desain (ACC)
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      {/* 3. FOOTER */}
      <footer className="border-t bg-background py-6 px-4 text-center text-xs text-muted-foreground mt-auto">
        <p className="font-semibold text-foreground">
          ERP Konveksi Studio Indonesia
        </p>
        <p className="mt-1">
          Sistem Manajemen Produksi &amp; Persetujuan Desain Terpadu.
        </p>
      </footer>

      {/* MODAL APPROVAL CONFIRMATION */}
      <Sheet open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0"
        >
          <div className="flex flex-col h-full w-full">
            <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
              <SheetTitle className="flex items-center gap-2 text-base font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="size-5" />
                Setujui Desain untuk Produksi
              </SheetTitle>
              <SheetDescription className="text-xs">
                Dengan menyetujui desain ini, Anda mengonfirmasi bahwa posisi
                sablon, warna, dan tata letak sudah sesuai untuk dicetak.
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              <Textarea
                placeholder="Catatan persetujuan tambahan (opsional)..."
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                className="rounded-xl text-xs min-h-[80px]"
              />
            </div>

            <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setApproveDialogOpen(false)}
                className="h-9 rounded-xl text-xs font-semibold px-4"
              >
                Batal
              </Button>
              <Button
                type="button"
                disabled={approveMutation.isPending}
                onClick={handleApproveSubmit}
                className="h-9 rounded-xl text-xs font-semibold px-4 gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {approveMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="size-4" />
                )}
                Ya, Saya Setuju (ACC)
              </Button>
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>

      {/* MODAL REVISION REQUEST */}
      <Sheet open={revisionDialogOpen} onOpenChange={setRevisionDialogOpen}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-md flex flex-col h-full p-0 gap-0"
        >
          <div className="flex flex-col h-full w-full">
            <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
              <SheetTitle className="flex items-center gap-2 text-base font-semibold text-rose-600 dark:text-rose-400">
                <MessageSquare className="size-5" />
                Tuliskan Catatan Revisi Desain
              </SheetTitle>
              <SheetDescription className="text-xs">
                Jelaskan bagian desain yang perlu diubah oleh tim desainer kami
                secara detail.
              </SheetDescription>
            </SheetHeader>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 text-xs">
              <Textarea
                placeholder="Contoh: Mohon perbesar logo di bagian dada 2cm dan ganti warna tulisan menjadi putih..."
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                className="rounded-xl text-xs min-h-[100px]"
              />
            </div>

            <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
              <Button
                type="button"
                variant="outline"
                onClick={() => setRevisionDialogOpen(false)}
                className="rounded-xl text-xs font-semibold h-9 px-4"
              >
                Batal
              </Button>
              <Button
                type="button"
                disabled={revisionMutation.isPending || !revisionNotes.trim()}
                onClick={handleRevisionSubmit}
                className="rounded-xl text-xs font-semibold h-9 px-4 gap-2 bg-rose-600 hover:bg-rose-700 text-white"
              >
                {revisionMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <RotateCcw className="size-4" />
                )}
                Kirim Permintaan Revisi
              </Button>
            </SheetFooter>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}
