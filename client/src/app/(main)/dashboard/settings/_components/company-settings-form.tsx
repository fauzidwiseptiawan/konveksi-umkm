"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import {
  Building2,
  Camera,
  CreditCard,
  FileText,
  Globe,
  Loader2,
  Mail,
  MapPin,
  Phone,
  Receipt,
  Save,
  Share2,
  Trash2,
} from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSystemSettings, useUpdateSystemSettings } from "@/hooks/queries/use-system-settings-queries";
import { getInitials } from "@/lib/utils";

const companySettingSchema = z.object({
  companyName: z.string().min(2, "Nama konveksi minimal 2 karakter"),
  npwp: z.string().optional().or(z.literal("")),
  phone: z.string().optional().or(z.literal("")),
  email: z.string().email("Format email tidak valid").optional().or(z.literal("")),
  address: z.string().optional().or(z.literal("")),
  bankName: z.string().optional().or(z.literal("")),
  bankAccountNo: z.string().optional().or(z.literal("")),
  bankAccountName: z.string().optional().or(z.literal("")),
  invoiceNotes: z.string().optional().or(z.literal("")),
  websiteUrl: z.string().optional().or(z.literal("")),
  instagramUrl: z.string().optional().or(z.literal("")),
});

type CompanySettingFormValues = z.infer<typeof companySettingSchema>;

export function CompanySettingsForm() {
  const { data: settings, isLoading } = useSystemSettings();
  const updateSettingsMutation = useUpdateSystemSettings();

  const logoInputRef = useRef<HTMLInputElement>(null);
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<CompanySettingFormValues>({
    resolver: zodResolver(companySettingSchema),
    defaultValues: {
      companyName: "",
      npwp: "",
      phone: "",
      email: "",
      address: "",
      bankName: "",
      bankAccountNo: "",
      bankAccountName: "",
      invoiceNotes: "",
      websiteUrl: "",
      instagramUrl: "",
    },
  });

  useEffect(() => {
    if (settings) {
      reset({
        companyName: settings.companyName || "",
        npwp: settings.npwp || "",
        phone: settings.phone || "",
        email: settings.email || "",
        address: settings.address || "",
        bankName: settings.bankName || "",
        bankAccountNo: settings.bankAccountNo || "",
        bankAccountName: settings.bankAccountName || "",
        invoiceNotes: settings.invoiceNotes || "",
        websiteUrl: settings.websiteUrl || "",
        instagramUrl: settings.instagramUrl || "",
      });
      setLogoPreview(settings.logoUrl || null);
    }
  }, [settings, reset]);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Ukuran berkas maksimal 2MB");
        return;
      }
      setLogoFile(file);
      setLogoPreview(URL.createObjectURL(file));
    }
  };

  const onSubmit = (values: CompanySettingFormValues) => {
    updateSettingsMutation.mutate(
      {
        data: values,
        logoFile: logoFile || undefined,
      },
      {
        onSuccess: () => {
          toast.success("Pengaturan konveksi berhasil disimpan.");
          setLogoFile(null);
        },
        onError: (err: any) => {
          toast.error(err?.message || "Gagal menyimpan pengaturan konveksi.");
        },
      },
    );
  };

  if (isLoading) {
    return <div className="p-8 text-center text-sm text-muted-foreground">Memuat data pengaturan konveksi...</div>;
  }

  const isPending = updateSettingsMutation.isPending;
  const hasChanges = isDirty || logoFile !== null;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Building2 className="size-5 text-primary" />
            Identitas Konveksi & Logo
          </CardTitle>
          <CardDescription>
            Informasi identitas perusahaan konveksi yang dicetak pada Faktur/Invoice dan Kuitansi Pembayaran.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Logo Upload Box */}
          <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed border-border p-4 bg-muted/30 sm:flex-row sm:items-start">
            <div className="relative group">
              <Avatar className="h-20 w-20 rounded-2xl ring-2 ring-primary/20 bg-background">
                <AvatarImage src={logoPreview || undefined} alt="Logo" className="object-contain p-1" />
                <AvatarFallback className="rounded-2xl text-xl font-bold bg-primary/10 text-primary">
                  {getInitials(settings?.companyName || "KN")}
                </AvatarFallback>
              </Avatar>
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="absolute inset-0 flex items-center justify-center rounded-2xl bg-black/40 text-white opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Camera className="size-6" />
              </button>
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1">
              <p className="text-sm font-medium text-foreground">Logo Resmi Konveksi</p>
              <p className="text-xs text-muted-foreground">
                Gunakan gambar transparan (PNG/WebP) rasio persegi. Otomatis dikompresi oleh server backend.
              </p>
              <div className="mt-2 flex flex-wrap justify-center sm:justify-start gap-2">
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleLogoChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => logoInputRef.current?.click()}
                  className="gap-1.5 text-xs"
                >
                  <Camera className="size-3.5" />
                  Unggah Logo Baru
                </Button>

                {logoFile && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setLogoFile(null);
                      setLogoPreview(settings?.logoUrl || null);
                    }}
                    className="gap-1.5 text-xs text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" />
                    Batal Pilih
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Form Fields: General */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="companyName" className="text-xs font-medium flex items-center gap-1.5">
                <Building2 className="size-3.5 text-muted-foreground" />
                Nama Konveksi / Perusahaan *
              </Label>
              <Input
                id="companyName"
                placeholder="misal: CV Konveksi Nusantara"
                {...register("companyName")}
                className={errors.companyName ? "border-destructive focus-visible:ring-destructive" : ""}
              />
              {errors.companyName && <p className="text-xs text-destructive">{errors.companyName.message}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="npwp" className="text-xs font-medium flex items-center gap-1.5">
                <FileText className="size-3.5 text-muted-foreground" />
                NPWP (Nomor Pokok Wajib Pajak)
              </Label>
              <Input id="npwp" placeholder="misal: 01.234.567.8-901.000" {...register("npwp")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-xs font-medium flex items-center gap-1.5">
                <Phone className="size-3.5 text-muted-foreground" />
                Nomor Telepon / WhatsApp
              </Label>
              <Input id="phone" placeholder="misal: 081234567890" {...register("phone")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium flex items-center gap-1.5">
                <Mail className="size-3.5 text-muted-foreground" />
                Email Kontak Perusahaan
              </Label>
              <Input id="email" type="email" placeholder="info@konveksi.id" {...register("email")} />
              {errors.email && <p className="text-xs text-destructive">{errors.email.message}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address" className="text-xs font-medium flex items-center gap-1.5">
              <MapPin className="size-3.5 text-muted-foreground" />
              Alamat Lengkap Konveksi
            </Label>
            <Textarea
              id="address"
              rows={2}
              placeholder="Jl. Industri Konveksi No. 88, Bandung, Jawa Barat"
              {...register("address")}
            />
          </div>
        </CardContent>
      </Card>

      {/* Payment & Bank Details */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <CreditCard className="size-5 text-primary" />
            Rekening Pembayaran Utama
          </CardTitle>
          <CardDescription>
            Rekening bank resmi yang akan ditayangkan di invoice pembayaran pelanggan.
          </CardDescription>
        </CardHeader>

        <CardContent className="grid gap-4 sm:grid-cols-3">
          <div className="space-y-2">
            <Label htmlFor="bankName" className="text-xs font-medium">
              Nama Bank
            </Label>
            <Input id="bankName" placeholder="Bank BCA / Mandiri" {...register("bankName")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bankAccountNo" className="text-xs font-medium">
              Nomor Rekening
            </Label>
            <Input id="bankAccountNo" placeholder="1234567890" {...register("bankAccountNo")} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="bankAccountName" className="text-xs font-medium">
              Atas Nama Rekening
            </Label>
            <Input id="bankAccountName" placeholder="CV Konveksi Nusantara" {...register("bankAccountName")} />
          </div>
        </CardContent>
      </Card>

      {/* Terms & Notes */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Receipt className="size-5 text-primary" />
            Catatan Invoice & Media Sosial
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="invoiceNotes" className="text-xs font-medium">
              Catatan Kaki Invoice / Ketentuan Garansi
            </Label>
            <Textarea
              id="invoiceNotes"
              rows={3}
              placeholder="Terima kasih atas pesanan Anda. DP minimal 50% sebelum proses produksi."
              {...register("invoiceNotes")}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="websiteUrl" className="text-xs font-medium flex items-center gap-1.5">
                <Globe className="size-3.5 text-muted-foreground" />
                Website URL
              </Label>
              <Input id="websiteUrl" placeholder="https://konveksi.id" {...register("websiteUrl")} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="instagramUrl" className="text-xs font-medium flex items-center gap-1.5">
                <Share2 className="size-3.5 text-muted-foreground" />
                Instagram / Medsos URL
              </Label>
              <Input id="instagramUrl" placeholder="https://instagram.com/konveksi" {...register("instagramUrl")} />
            </div>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end border-t border-border pt-4">
          <Button type="submit" disabled={isPending || !hasChanges} className="gap-2">
            {isPending ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Simpan Pengaturan Konveksi
          </Button>
        </CardFooter>
      </Card>
    </form>
  );
}
