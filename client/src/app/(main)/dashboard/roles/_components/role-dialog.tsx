"use client";

import { useEffect, useMemo, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  CheckCircle2,
  FileSpreadsheet,
  Image as ImageIcon,
  KeyRound,
  Loader2,
  Lock,
  Package,
  ReceiptText,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  UserCheck,
  Users,
} from "lucide-react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { useCreateRole, usePermissionsList, useUpdateRole } from "@/hooks/queries/use-role-queries";
import { ApiClientError } from "@/services/api-client";
import type { PermissionItem, Role } from "@/types/entities/role.types";

const roleSchema = z.object({
  name: z.string().min(2, "Nama role minimal 2 karakter"),
  code: z.string().min(2, "Kode role minimal 2 karakter"),
  description: z.string().optional(),
});

type RoleFormData = z.infer<typeof roleSchema>;

interface RoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role | null;
}

const MODULE_ICONS: Record<string, LucideIcon> = {
  user: Users,
  role: Lock,
  permission: KeyRound,
  customer: UserCheck,
  "raw-material": Boxes,
  product: Package,
  order: ShoppingBag,
  invoice: ReceiptText,
  design: ImageIcon,
  "production-log": FileSpreadsheet,
  report: Sparkles,
};

const MODULE_LABELS: Record<string, string> = {
  user: "Pengguna (Users)",
  role: "Role & Wewenang",
  permission: "Hak Akses System",
  customer: "Data Pelanggan",
  "raw-material": "Bahan Baku & Stok",
  product: "Katalog Produk",
  order: "Pesanan Konveksi",
  invoice: "Faktur & Tagihan",
  design: "Upload & Preview Desain",
  "production-log": "Log & Tahap Produksi",
  "stock-movement": "Pergerakan Stok",
  payment: "Pembayaran & DP",
  report: "Laporan & Analitik",
};

export function RoleDialog({ open, onOpenChange, role }: RoleDialogProps) {
  const isEditing = Boolean(role);
  const isSystemRole = isEditing && Boolean(role && ["SUPER_ADMIN", "ADMIN"].includes(role.code.toUpperCase()));

  const { data: allPermissions = [], isLoading: isPermsLoading } = usePermissionsList();
  const createMutation = useCreateRole();
  const updateMutation = useUpdateRole();

  const isPending = createMutation.isPending || updateMutation.isPending;

  const [selectedPerms, setSelectedPerms] = useState<string[]>([]);
  const [permSearch, setPermSearch] = useState("");

  const form = useForm<RoleFormData>({
    resolver: zodResolver(roleSchema),
    defaultValues: {
      name: "",
      code: "",
      description: "",
    },
  });

  useEffect(() => {
    if (role) {
      form.reset({
        name: role.name,
        code: role.code,
        description: role.description ?? "",
      });
      setSelectedPerms(role.permissions.map((p) => p.code));
    } else {
      form.reset({
        name: "",
        code: "",
        description: "",
      });
      setSelectedPerms([]);
    }
    setPermSearch("");
  }, [role, form]);

  // Group & Filter permissions by module
  const groupedPermissions = useMemo(() => {
    const map: Record<string, PermissionItem[]> = {};
    const searchLower = permSearch.toLowerCase();

    for (const perm of allPermissions) {
      if (
        searchLower &&
        !perm.name.toLowerCase().includes(searchLower) &&
        !perm.code.toLowerCase().includes(searchLower) &&
        !perm.module.toLowerCase().includes(searchLower)
      ) {
        continue;
      }

      const mod = perm.module || "Lainnya";
      if (!map[mod]) map[mod] = [];
      map[mod].push(perm);
    }
    return map;
  }, [allPermissions, permSearch]);

  const togglePermission = (code: string) => {
    setSelectedPerms((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));
  };

  const toggleModule = (modulePerms: PermissionItem[]) => {
    const codes = modulePerms.map((p) => p.code);
    const allSelected = codes.every((c) => selectedPerms.includes(c));

    if (allSelected) {
      setSelectedPerms((prev) => prev.filter((c) => !codes.includes(c)));
    } else {
      setSelectedPerms((prev) => Array.from(new Set([...prev, ...codes])));
    }
  };

  const applyPreset = (presetType: "all" | "production" | "cashier" | "clear") => {
    if (presetType === "all") {
      setSelectedPerms(allPermissions.map((p) => p.code));
    } else if (presetType === "clear") {
      setSelectedPerms([]);
    } else if (presetType === "production") {
      const prodModules = ["product", "raw-material", "design", "order", "production-log", "stock-movement"];
      setSelectedPerms(allPermissions.filter((p) => prodModules.includes(p.module)).map((p) => p.code));
    } else if (presetType === "cashier") {
      const cashierModules = ["customer", "order", "invoice", "payment", "product"];
      setSelectedPerms(allPermissions.filter((p) => cashierModules.includes(p.module)).map((p) => p.code));
    }
  };

  const onSubmit = (data: RoleFormData) => {
    if (isEditing && role) {
      updateMutation.mutate(
        {
          id: role.id,
          data: {
            name: data.name,
            description: data.description,
            permissionCodes: selectedPerms,
          },
        },
        {
          onSuccess: () => {
            toast.success("Role berhasil diperbarui.");
            onOpenChange(false);
          },
          onError: (err) => {
            toast.error(err.message || "Gagal memperbarui role.");
          },
        },
      );
    } else {
      createMutation.mutate(
        {
          name: data.name,
          code: data.code.toLowerCase().replace(/\s+/g, "_"),
          description: data.description,
          permissionCodes: selectedPerms,
        },
        {
          onSuccess: () => {
            toast.success("Role baru berhasil ditambahkan.");
            onOpenChange(false);
          },
          onError: (err) => {
            if (err instanceof ApiClientError && err.statusCode === 409) {
              toast.error(`Kode role '${data.code}' sudah digunakan.`);
            } else {
              toast.error(err.message || "Gagal menambahkan role.");
            }
          },
        },
      );
    }
  };

  const isPermsLoadingBool = Boolean(isPermsLoading);

  const renderPermissionsMatrix = () => {
    if (isPermsLoadingBool) {
      return (
        <div className="flex items-center justify-center p-8 text-muted-foreground text-sm">
          <Loader2 className="mr-2 size-4 animate-spin text-primary" />
          Memuat daftar permission dari backend...
        </div>
      );
    }

    if (Object.keys(groupedPermissions).length === 0) {
      return (
        <div className="p-6 text-center text-muted-foreground text-sm">
          Tidak ada izin akses yang cocok dengan pencarian &apos;{permSearch}&apos;.
        </div>
      );
    }

    return Object.entries(groupedPermissions).map(([moduleName, perms]) => {
      const ModuleIcon = MODULE_ICONS[moduleName] || KeyRound;
      const moduleTitle = MODULE_LABELS[moduleName] || `Modul ${moduleName}`;
      const allInModuleSelected = perms.every((p) => selectedPerms.includes(p.code));
      const selectedCount = perms.filter((p) => selectedPerms.includes(p.code)).length;

      return (
        <div
          key={moduleName}
          className="overflow-hidden rounded-xl border bg-card shadow-xs transition-all hover:border-primary/30"
        >
          <div className="flex items-center justify-between border-b bg-muted/40 px-4 py-2.5">
            <div className="flex items-center gap-2">
              <div className="grid size-6 place-items-center rounded-md border bg-background text-primary">
                <ModuleIcon className="size-3.5" />
              </div>
              <span className="font-semibold text-foreground text-xs">{moduleTitle}</span>
              <Badge variant="outline" className="px-1.5 text-[10px] font-normal">
                {selectedCount}/{perms.length} aktif
              </Badge>
            </div>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => toggleModule(perms)}
              className="h-6 px-2 text-[11px] font-medium"
            >
              {allInModuleSelected ? "Batal Semua Modul" : "Pilih Semua Modul"}
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-2 p-3 sm:grid-cols-2">
            {perms.map((perm) => {
              const isChecked = selectedPerms.includes(perm.code);
              const inputId = `perm-check-${perm.code}`;

              return (
                <label
                  key={perm.code}
                  htmlFor={inputId}
                  className={`flex w-full cursor-pointer items-start gap-2.5 rounded-lg border p-2.5 text-left transition-all ${
                    isChecked
                      ? "border-primary/40 bg-primary/5 text-foreground"
                      : "border-border/60 bg-background text-muted-foreground hover:bg-muted/40"
                  }`}
                >
                  <Checkbox
                    id={inputId}
                    checked={isChecked}
                    onCheckedChange={() => togglePermission(perm.code)}
                    className="mt-0.5"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-medium text-xs leading-none text-foreground">{perm.name}</span>
                      {isChecked && <CheckCircle2 className="size-3 shrink-0 text-primary" />}
                    </div>
                    <span className="mt-1 font-mono text-[10px] text-muted-foreground opacity-80">{perm.code}</span>
                  </div>
                </label>
              );
            })}
          </div>
        </div>
      );
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-3xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-bold text-xl">
            <ShieldCheck className="size-5 text-primary" />
            {isEditing ? "Edit Role & Matriks Hak Akses" : "Buat Role Pengguna Baru"}
          </DialogTitle>
          <DialogDescription>
            Konfigurasikan nama role dan centang izin modul yang diperbolehkan untuk diakses oleh tim konveksi.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-2">
          {/* Main Info */}
          <FieldGroup className="gap-3 rounded-xl border bg-muted/20 p-4">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Controller
                control={form.control}
                name="name"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="role-name" className="font-semibold text-xs">
                      Nama Role
                    </FieldLabel>
                    <Input {...field} id="role-name" placeholder="Contoh: Staff Produksi & Sablon" />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />

              <Controller
                control={form.control}
                name="code"
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="role-code" className="font-semibold text-xs">
                      Kode Unik Role
                    </FieldLabel>
                    <Input
                      {...field}
                      id="role-code"
                      disabled={isEditing}
                      placeholder="Contoh: staff_produksi"
                      className="font-mono text-xs"
                    />
                    {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
                  </Field>
                )}
              />
            </div>

            <Controller
              control={form.control}
              name="description"
              render={({ field }) => (
                <Field>
                  <FieldLabel htmlFor="role-desc" className="font-semibold text-xs">
                    Deskripsi Tugas & Tanggung Jawab
                  </FieldLabel>
                  <Input {...field} id="role-desc" placeholder="Bertanggung jawab atas pemotongan kain & QC sablon" />
                </Field>
              )}
            />
          </FieldGroup>

          {/* Quick Presets Bar */}
          <div className="flex flex-col gap-3 rounded-xl border bg-card p-4">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="font-semibold text-foreground text-sm">Preset Hak Akses Cepat</h3>
                <p className="text-muted-foreground text-xs">Pilih pola permission otomatis sesuai fungsi staf.</p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset("production")}
                  className="h-7 text-xs"
                >
                  Tim Produksi
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset("cashier")}
                  className="h-7 text-xs"
                >
                  Kasir & Faktur
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => applyPreset("all")}
                  className="h-7 text-xs"
                >
                  Pilih Semua
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => applyPreset("clear")}
                  className="h-7 text-xs text-muted-foreground"
                >
                  Reset
                </Button>
              </div>
            </div>

            {/* Matrix Search & Summary */}
            <div className="flex items-center justify-between gap-3 border-t pt-3">
              <div className="relative flex-1">
                <Search className="absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Cari nama atau kode izin akses (misal: order, view, product)..."
                  value={permSearch}
                  onChange={(e) => setPermSearch(e.target.value)}
                  className="h-8 pl-8 text-xs"
                />
              </div>
              <Badge variant="secondary" className="font-medium text-xs">
                {selectedPerms.length} dari {allPermissions.length} Izin Dipilih
              </Badge>
            </div>
          </div>

          {/* Permissions Matrix Grouped by Module */}
          <div className="space-y-4">{renderPermissionsMatrix()}</div>

          <DialogFooter className="pt-2">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending || isSystemRole}>
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? "Simpan Perubahan" : "Buat Role Baru"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
