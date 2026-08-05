"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  Camera,
  Loader2,
  Lock,
  Mail,
  Phone,
  Save,
  Shield,
  User,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Switch } from "@/components/ui/switch";
import { useRoles } from "@/hooks/queries/use-role-queries";
import { useCreateUser, useUpdateUser } from "@/hooks/queries/use-user-queries";
import { getInitials } from "@/lib/utils";
import type { UserItem } from "@/types/user.types";

const createUserSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().email("Format email tidak valid").max(255),
  password: z.string().min(8, "Kata sandi minimal 8 karakter").max(128),
  phoneNumber: z.string().max(20).optional().or(z.literal("")),
  roleIds: z.array(z.string()).min(1, "Pilih minimal 1 role"),
  isActive: z.boolean().default(true),
});

const updateUserSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().email("Format email tidak valid").max(255),
  password: z.string().optional().or(z.literal("")),
  phoneNumber: z.string().max(20).optional().or(z.literal("")),
  roleIds: z.array(z.string()).min(1, "Pilih minimal 1 role"),
  isActive: z.boolean().default(true),
});

interface UserSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user?: UserItem | null;
}

export function UserSheet({ open, onOpenChange, user }: UserSheetProps) {
  const isEditing = Boolean(user);
  const createUserMutation = useCreateUser();
  const updateUserMutation = useUpdateUser();
  const { data: roles = [], isLoading: isLoadingRoles } = useRoles();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const schema = isEditing ? updateUserSchema : createUserSchema;

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
      phoneNumber: "",
      roleIds: [] as string[],
      isActive: true,
    },
  });

  const selectedRoleIds = watch("roleIds") || [];
  const isActiveValue = watch("isActive");

  useEffect(() => {
    if (open) {
      if (user) {
        reset({
          name: user.name,
          email: user.email,
          password: "",
          phoneNumber: user.phoneNumber || "",
          roleIds: user.roles?.map((r) => r.id) || [],
          isActive: user.isActive,
        });
        setAvatarPreview(user.avatarUrl || null);
      } else {
        reset({
          name: "",
          email: "",
          password: "",
          phoneNumber: "",
          roleIds: roles.length > 0 ? [roles[0].id] : [],
          isActive: true,
        });
        setAvatarPreview(null);
      }
      setAvatarFile(null);
    }
  }, [open, user, roles, reset]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        toast.error("Ukuran pasfoto maksimal 2MB");
        return;
      }
      setAvatarFile(file);
      setAvatarPreview(URL.createObjectURL(file));
    }
  };

  const handleRoleToggle = (roleId: string, checked: boolean) => {
    if (checked) {
      setValue("roleIds", [...selectedRoleIds, roleId], {
        shouldValidate: true,
      });
    } else {
      setValue(
        "roleIds",
        selectedRoleIds.filter((id) => id !== roleId),
        { shouldValidate: true },
      );
    }
  };

  const onSubmit = (values: any) => {
    if (isEditing && user) {
      updateUserMutation.mutate(
        {
          id: user.id,
          data: {
            name: values.name,
            email: values.email,
            password: values.password || undefined,
            phoneNumber: values.phoneNumber || undefined,
            roleIds: values.roleIds,
            isActive: values.isActive,
          },
          avatarFile: avatarFile || undefined,
        },
        {
          onSuccess: () => {
            toast.success("Pengguna berhasil diperbarui.");
            onOpenChange(false);
          },
          onError: (err: any) => {
            toast.error(err?.message || "Gagal memperbarui pengguna.");
          },
        },
      );
    } else {
      createUserMutation.mutate(
        {
          data: {
            name: values.name,
            email: values.email,
            password: values.password,
            phoneNumber: values.phoneNumber || undefined,
            roleIds: values.roleIds,
            isActive: values.isActive,
          },
          avatarFile: avatarFile || undefined,
        },
        {
          onSuccess: () => {
            toast.success("Pengguna baru berhasil dibuat.");
            onOpenChange(false);
          },
          onError: (err: any) => {
            toast.error(err?.message || "Gagal membuat pengguna baru.");
          },
        },
      );
    }
  };

  const isPending =
    createUserMutation.isPending || updateUserMutation.isPending;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-lg md:max-w-xl flex flex-col h-full p-0 gap-0"
      >
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="flex flex-col h-full w-full"
        >
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="flex items-center gap-2">
              <User className="size-5 text-primary" />
              {isEditing ? "Edit Data Pengguna" : "Tambah Pengguna Baru"}
            </SheetTitle>
            <SheetDescription>
              Isi formulir di bawah ini untuk membuat atau memperbarui akun
              anggota tim konveksi.
            </SheetDescription>
          </SheetHeader>

          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Avatar Header */}
            <div className="flex items-center gap-4 rounded-xl border border-border p-3 bg-muted/20">
              <div className="relative">
                <Avatar className="h-16 w-16 border-2 border-background ring-1 ring-border">
                  <AvatarImage
                    src={avatarPreview || undefined}
                    className="object-cover"
                  />
                  <AvatarFallback className="font-bold">
                    {getInitials(watch("name") || "User")}
                  </AvatarFallback>
                </Avatar>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 flex size-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-xs"
                >
                  <Camera className="size-3" />
                </button>
              </div>
              <div className="flex-1 space-y-1">
                <p className="text-xs font-semibold">Foto Profil (Avatar)</p>
                <p className="text-[11px] text-muted-foreground">
                  Format JPG/PNG/WebP maks 2MB.
                </p>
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
                  className="h-7 text-xs"
                >
                  Pilih Berkas
                </Button>
              </div>
            </div>

            <div className="grid gap-3">
              <div className="space-y-1.5">
                <Label
                  htmlFor="name"
                  className="text-xs font-medium flex items-center gap-1"
                >
                  <User className="size-3 text-muted-foreground" /> Nama Lengkap
                  *
                </Label>
                <Input
                  id="name"
                  placeholder="misal: Ahmad Staff"
                  {...register("name")}
                  className={
                    errors.name
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                />
                {errors.name && (
                  <p className="text-[11px] text-destructive">
                    {errors.name.message as string}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="email"
                  className="text-xs font-medium flex items-center gap-1"
                >
                  <Mail className="size-3 text-muted-foreground" /> Alamat Email
                  *
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="user@konveksi.id"
                  {...register("email")}
                  className={
                    errors.email
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                />
                {errors.email && (
                  <p className="text-[11px] text-destructive">
                    {errors.email.message as string}
                  </p>
                )}
              </div>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="password"
                  className="text-xs font-medium flex items-center gap-1"
                >
                  <Lock className="size-3 text-muted-foreground" /> Kata Sandi{" "}
                  {isEditing ? "(Opsional)" : "*"}
                </Label>
                <Input
                  id="password"
                  type="password"
                  placeholder={
                    isEditing
                      ? "Biarkan kosong jika tidak diubah"
                      : "Minimal 8 karakter"
                  }
                  {...register("password")}
                  className={
                    errors.password
                      ? "border-destructive focus-visible:ring-destructive"
                      : ""
                  }
                />
                {errors.password && (
                  <p className="text-[11px] text-destructive">
                    {errors.password.message as string}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="phoneNumber"
                  className="text-xs font-medium flex items-center gap-1"
                >
                  <Phone className="size-3 text-muted-foreground" /> No Telepon
                  / WA
                </Label>
                <Input
                  id="phoneNumber"
                  placeholder="08123456789"
                  {...register("phoneNumber")}
                />
              </div>
            </div>

            {/* Roles Selection */}
            <div className="space-y-2">
              <Label className="text-xs font-medium flex items-center gap-1">
                <Shield className="size-3 text-muted-foreground" /> Hak Peran /
                Role *
              </Label>
              {isLoadingRoles ? (
                <p className="text-xs text-muted-foreground">
                  Memuat daftar role...
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2 rounded-xl border border-border p-3 bg-muted/20">
                  {roles.map((role) => {
                    const isChecked = selectedRoleIds.includes(role.id);
                    return (
                      <label
                        key={role.id}
                        className="flex items-center gap-2 cursor-pointer text-xs font-medium"
                      >
                        <Checkbox
                          checked={isChecked}
                          onCheckedChange={(checked) =>
                            handleRoleToggle(role.id, Boolean(checked))
                          }
                        />
                        <span>{role.name}</span>
                      </label>
                    );
                  })}
                </div>
              )}
              {errors.roleIds && (
                <p className="text-[11px] text-destructive">
                  {errors.roleIds.message as string}
                </p>
              )}
            </div>

            {/* Active Switch */}
            <div className="flex items-center justify-between rounded-xl border border-border p-3">
              <div>
                <p className="text-xs font-semibold">Status Akun</p>
                <p className="text-[11px] text-muted-foreground">
                  Akun aktif dapat melakukan login ke dalam aplikasi
                </p>
              </div>
              <Switch
                checked={isActiveValue}
                onCheckedChange={(val) => setValue("isActive", val)}
              />
            </div>
          </div>

          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isPending}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending} className="gap-2">
              {isPending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Save className="size-4" />
              )}
              {isEditing ? "Simpan Perubahan" : "Buat Akun Baru"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
