"use client";

import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { Camera, Loader2, Mail, Phone, Save, Trash2, User, Upload } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useUpdateProfile } from "@/hooks/queries/use-auth-queries";
import { getInitials } from "@/lib/utils";
import type { UserProfile } from "@/types/auth.types";

const profileSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(100, "Nama maksimal 100 karakter"),
  phoneNumber: z.string().max(20, "Nomor telepon maksimal 20 karakter").optional().or(z.literal("")),
});

type ProfileFormValues = z.infer<typeof profileSchema>;

interface ProfileInfoFormProps {
  user: UserProfile | null;
}

export function ProfileInfoForm({ user }: ProfileInfoFormProps) {
  const updateProfileMutation = useUpdateProfile();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      phoneNumber: user?.phoneNumber || "",
    },
  });

  useEffect(() => {
    if (user) {
      reset({
        name: user.name,
        phoneNumber: user.phoneNumber || "",
      });
      setAvatarPreview(user.avatarUrl || null);
    }
  }, [user, reset]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Ukuran berkas maksimal 2MB");
        return;
      }
      if (!file.type.startsWith("image/")) {
        toast.error("Format file harus berupa gambar");
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleRemoveAvatarPreview = () => {
    setAvatarFile(null);
    setAvatarPreview(user?.avatarUrl || null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const onSubmit = (values: ProfileFormValues) => {
    updateProfileMutation.mutate(
      {
        data: {
          name: values.name,
          phoneNumber: values.phoneNumber || undefined,
        },
        avatar: avatarFile || undefined,
      },
      {
        onSuccess: () => {
          toast.success("Profil berhasil diperbarui.");
          setAvatarFile(null);
        },
        onError: (err: any) => {
          toast.error(err?.message || "Gagal memperbarui profil.");
        },
      },
    );
  };

  const isPending = updateProfileMutation.isPending;
  const hasChanges = isDirty || avatarFile !== null;

  return (
    <Card className="shadow-2xs border-border">
      <CardHeader>
        <CardTitle className="text-base font-semibold flex items-center gap-2">
          <User className="size-4 text-primary" />
          Informasi Pribadi
        </CardTitle>
        <CardDescription>
          Kelola foto profil, nama lengkap, dan kontak telepon akun Anda.
        </CardDescription>
      </CardHeader>

      <form onSubmit={handleSubmit(onSubmit)}>
        <CardContent className="space-y-6">
          {/* Clean Enterprise Avatar Section */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 p-4 rounded-xl border border-border bg-muted/20">
            <div className="relative shrink-0">
              <Avatar className="h-20 w-20 rounded-full border-2 border-background ring-1 ring-border shadow-2xs">
                <AvatarImage
                  src={avatarPreview || undefined}
                  alt={user?.name || "User"}
                  className="object-cover"
                />
                <AvatarFallback className="rounded-full bg-muted text-foreground text-xl font-bold">
                  {getInitials(user?.name || "User")}
                </AvatarFallback>
              </Avatar>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 flex size-7 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs hover:bg-primary/90 transition-colors"
                title="Ganti Foto"
              >
                <Camera className="size-3.5" />
              </button>
            </div>

            <div className="flex-1 text-center sm:text-left space-y-1.5">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h4 className="text-sm font-semibold text-foreground">Foto Profil</h4>
                {avatarFile && (
                  <span className="text-[11px] font-medium text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                    Foto Baru Dipilih
                  </span>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                Format yang didukung: JPEG, PNG, atau WebP. Ukuran maksimal: 2MB.
              </p>

              <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                  className="gap-1.5 text-xs h-8"
                >
                  <Upload className="size-3.5" />
                  Unggah Foto Baru
                </Button>

                {avatarFile && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveAvatarPreview}
                    className="gap-1.5 text-xs h-8 text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="size-3.5" />
                    Batalkan
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Input Fields */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="name" className="text-xs font-medium flex items-center gap-1.5">
                <User className="size-3.5 text-muted-foreground" />
                Nama Lengkap
              </Label>
              <Input
                id="name"
                placeholder="Masukkan nama lengkap"
                {...register("name")}
                className={errors.name ? "border-destructive focus-visible:ring-destructive" : ""}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="phoneNumber" className="text-xs font-medium flex items-center gap-1.5">
                <Phone className="size-3.5 text-muted-foreground" />
                Nomor Telepon / WhatsApp
              </Label>
              <Input
                id="phoneNumber"
                placeholder="misal: 08123456789"
                {...register("phoneNumber")}
                className={errors.phoneNumber ? "border-destructive focus-visible:ring-destructive" : ""}
              />
              {errors.phoneNumber && (
                <p className="text-xs text-destructive">{errors.phoneNumber.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-medium flex items-center gap-1.5">
              <Mail className="size-3.5 text-muted-foreground" />
              Alamat Email (Terkunci)
            </Label>
            <Input
              id="email"
              value={user?.email || ""}
              disabled
              className="bg-muted text-muted-foreground cursor-not-allowed font-mono text-xs"
            />
            <p className="text-xs text-muted-foreground">
              Alamat email terdaftar tidak dapat diubah secara langsung.
            </p>
          </div>
        </CardContent>

        <CardFooter className="flex justify-end border-t border-border pt-4">
          <Button type="submit" disabled={isPending || !hasChanges} className="gap-2 text-xs font-medium">
            {isPending ? <Loader2 className="size-3.5 animate-spin" /> : <Save className="size-3.5" />}
            Simpan Perubahan
          </Button>
        </CardFooter>
      </form>
    </Card>
  );
}
