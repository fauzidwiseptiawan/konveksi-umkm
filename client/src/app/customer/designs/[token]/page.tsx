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

              <CardContent className="p-6 flex flex-col items-center justify-center min-h-[380px] sm:min-h-[460px] bg-neutral-950/5 dark:bg-neutral-950/40 relative">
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
                      Nama Karya Desain
                    </span>
                    <span className="font-bold text-sm text-foreground">
                      {design.title || "Spesifikasi Desain Sablon"}
                    </span>
                  </div>
                  <Badge variant="outline" className="font-mono text-[10px]">
                    DSGN
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <span className="text-[11px] text-muted-foreground block">
                      Pemilik Pesanan (Customer)
                    </span>
                    <span className="font-semibold text-foreground flex items-center gap-1.5 mt-0.5">
                      <User className="size-3.5 text-primary" />
                      {design.order?.customer?.name || "-"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[11px] text-muted-foreground block">
                      Kode Order Trx
                    </span>
                    <span className="font-semibold text-foreground mt-0.5 block font-mono">
                      {design.order?.orderNumber || "-"}
                    </span>
                  </div>
                </div>

                {design.notes && (
                  <div className="pt-2 border-t">
                    <span className="text-[11px] text-muted-foreground block mb-1">
                      Instruksi &amp; Spesifikasi Cetak
                    </span>
                    <p className="bg-muted/50 p-3 rounded-xl text-muted-foreground text-xs leading-relaxed border">
                      {design.notes}
                    </p>
                  </div>
                )}

                <div className="pt-2 border-t flex items-center justify-between text-[11px] text-muted-foreground">
                  <span>Terakhir diperbarui:</span>
                  <span className="font-medium text-foreground">
                    {formatDate(design.updatedAt)}
                  </span>
                </div>
              </CardContent>
            </Card>

            {/* Decision Action Buttons Card */}
            <Card className="rounded-2xl border bg-card shadow-sm p-5 space-y-4">
              <h3 className="font-bold text-sm text-foreground flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary" />
                Konfirmasi Persetujuan Anda
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Silakan periksa detail posisi artwork, warna, dan ukuran mockup di
                atas. Anda dapat menyetujui desain ini atau meminta revisi jika
                memerlukan penyesuaian.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => setRevisionDialogOpen(true)}
                  disabled={isApproved || revisionMutation.isPending}
                  className="rounded-xl border-rose-200 dark:border-rose-950 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-rose-800 font-semibold gap-2 shadow-xs"
                >
                  <RotateCcw className="size-4" />
                  Minta Revisi
                </Button>

                <Button
                  type="button"
                  size="lg"
                  onClick={() => setApproveDialogOpen(true)}
                  disabled={isApproved || approveMutation.isPending}
                  className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold gap-2 shadow-sm shadow-emerald-600/20"
                >
                  <CheckCircle2 className="size-4" />
                  {isApproved ? "Telah Disetujui" : "Setujui (ACC)"}
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>

      {/* 3. MODAL / SHEET APPROVE */}
      <Sheet open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <SheetContent side="right" className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 text-emerald-600">
              <CheckCircle2 className="size-5" />
              Konfirmasi Persetujuan Desain (ACC)
            </SheetTitle>
            <SheetDescription className="text-xs">
              Dengan menyetujui desain ini, Anda memberikan instruksi kepada tim
              pabrik untuk memulai produksi cetak sablon &amp; jahitan.
            </SheetDescription>
          </SheetHeader>

          <div className="py-6 space-y-4 text-xs">
            <div className="space-y-2">
              <label className="font-semibold text-foreground block">
                Catatan Tambahan (Opsional)
              </label>
              <Textarea
                placeholder="Contoh: Desain sudah sesuai, warna sablon putih tajam. Silakan lanjut cetak."
                value={approvalNotes}
                onChange={(e) => setApprovalNotes(e.target.value)}
                className="min-h-[120px] rounded-xl text-xs"
              />
            </div>
          </div>

          <SheetFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setApproveDialogOpen(false)}
              className="rounded-xl text-xs"
            >
              Batal
            </Button>
            <Button
              onClick={handleApproveSubmit}
              disabled={approveMutation.isPending}
              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-2"
            >
              {approveMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="size-3.5" />
              )}
              Proses ACC Desain
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>

      {/* 4. MODAL / SHEET REVISION */}
      <Sheet open={revisionDialogOpen} onOpenChange={setRevisionDialogOpen}>
        <SheetContent side="right" className="w-full sm:max-w-lg">
          <SheetHeader>
            <SheetTitle className="flex items-center gap-2 text-rose-600">
              <RotateCcw className="size-5" />
              Permintaan Revisi Desain
            </SheetTitle>
            <SheetDescription className="text-xs">
              Tuliskan detail perubahan warna, posisi artwork, atau komponen yang
              perlu disesuaikan oleh tim desainer.
            </SheetDescription>
          </SheetHeader>

          <div className="py-6 space-y-4 text-xs">
            <div className="space-y-2">
              <label className="font-semibold text-foreground block">
                Detail Catatan Revisi <span className="text-rose-500">*</span>
              </label>
              <Textarea
                placeholder="Tuliskan posisi atau warna yang ingin diubah. Contoh: Posisi logo di dada sebelah kiri dinaikkan 2 cm, dan warna huruf diubah menjadi merah hati."
                value={revisionNotes}
                onChange={(e) => setRevisionNotes(e.target.value)}
                className="min-h-[140px] rounded-xl text-xs"
              />
            </div>
          </div>

          <SheetFooter className="gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => setRevisionDialogOpen(false)}
              className="rounded-xl text-xs"
            >
              Batal
            </Button>
            <Button
              onClick={handleRevisionSubmit}
              disabled={revisionMutation.isPending}
              className="rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs gap-2"
            >
              {revisionMutation.isPending ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <MessageSquare className="size-3.5" />
              )}
              Kirim Catatan Revisi
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
}
