"use client";

import { useEffect, useMemo, useState } from "react";

import { zodResolver } from "@hookform/resolvers/zod";
import type { LucideIcon } from "lucide-react";
import {
  Boxes,
  Calendar,
  FileSpreadsheet,
  Image as ImageIcon,
  Kanban,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  MessageSquare,
  Package,
  ReceiptText,
  Search,
  Settings,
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
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  useCreateRole,
  usePermissionsList,
  useUpdateRole,
} from "@/hooks/queries/use-role-queries";
import { ApiClientError } from "@/services/api-client";
import type { PermissionItem, Role } from "@/types/entities/role.types";

const roleSchema = z.object({
  name: z.string().min(2, "Nama role minimal 2 karakter"),
  code: z.string().min(2, "Kode role minimal 2 karakter"),
  description: z.string().optional(),
});

type RoleFormData = z.infer<typeof roleSchema>;

interface RoleSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  role?: Role | null;
}

const MODULE_ICONS: Record<string, LucideIcon> = {
  dashboard: LayoutDashboard,
  chat: MessageSquare,
  calendar: Calendar,
  kanban: Kanban,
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
  "stock-movement": Boxes,
  payment: ReceiptText,
  report: Sparkles,
  setting: Settings,
};

const MODULE_LABELS: Record<string, string> = {
  dashboard: "Dashboard Utama",
  chat: "Pesan & Chat Internal",
  calendar: "Jadwal & Kalender Produksi",
  kanban: "Kanban Pengerjaan",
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
  setting: "Pengaturan Website",
};

export function RoleSheet({ open, onOpenChange, role }: RoleSheetProps) {
  const isEditing = Boolean(role);
  const isSystemRole =
    isEditing &&
    Boolean(role && ["SUPER_ADMIN", "ADMIN"].includes(role.code.toUpperCase()));

  const { data: allPermissions = [], isLoading: isPermsLoading } =
    usePermissionsList();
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
    if (open) {
      setPermSearch("");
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
    }
  }, [open, role, form]);

  const groupedPermissions = useMemo(() => {
    const map: Record<string, PermissionItem[]> = {};
    const searchLower = permSearch.toLowerCase().trim();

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
    setSelectedPerms((prev) =>
      prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code],
    );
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

  const selectAll = () => {
    setSelectedPerms(allPermissions.map((p) => p.code));
  };

  const clearAll = () => {
    setSelectedPerms([]);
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
          code: data.code.toLowerCase().trim().replace(/\s+/g, "_"),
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

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full sm:max-w-xl lg:max-w-2xl flex flex-col h-full p-0 gap-0"
      >
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col h-full w-full"
        >
          {/* Header */}
          <SheetHeader className="p-6 pb-4 border-b border-border bg-background shrink-0">
            <SheetTitle className="flex items-center gap-2 font-bold text-xl">
              <ShieldCheck className="size-5 text-primary" />
              {isEditing ? "Edit Role & Hak Akses" : "Buat Role Pengguna Baru"}
            </SheetTitle>
            <SheetDescription className="text-xs text-muted-foreground">
              Tentukan nama role dan centang hak akses modul yang diperbolehkan.
            </SheetDescription>
          </SheetHeader>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* Section 1: Informasi Role */}
            <div className="space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Controller
                  control={form.control}
                  name="name"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="role-name"
                        className="font-semibold text-xs"
                      >
                        Nama Role *
                      </FieldLabel>
                      <Input
                        {...field}
                        id="role-name"
                        placeholder="misal: Staff Produksi"
                        className="text-xs"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                <Controller
                  control={form.control}
                  name="code"
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel
                        htmlFor="role-code"
                        className="font-semibold text-xs"
                      >
                        Kode Role *
                      </FieldLabel>
                      <Input
                        {...field}
                        id="role-code"
                        disabled={isEditing}
                        placeholder="misal: staff_produksi"
                        className="font-mono text-xs"
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>

              <Controller
                control={form.control}
                name="description"
                render={({ field }) => (
                  <Field>
                    <FieldLabel
                      htmlFor="role-desc"
                      className="font-semibold text-xs"
                    >
                      Deskripsi
                    </FieldLabel>
                    <Input
                      {...field}
                      id="role-desc"
                      placeholder="Penjelasan singkat peran role ini..."
                      className="text-xs"
                    />
                  </Field>
                )}
              />
            </div>

            {/* Section 2: Hak Akses Modul */}
            <div className="space-y-4 pt-2 border-t border-border">
              {/* Header Bar: Title + Counter + Search + Controls */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm text-foreground">
                      Hak Akses Modul
                    </h3>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {selectedPerms.length} / {allPermissions.length} Terpilih
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={selectAll}
                      className="h-7 text-xs px-2.5"
                    >
                      Pilih Semua
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={clearAll}
                      className="h-7 text-xs px-2.5 text-muted-foreground"
                    >
                      Reset
                    </Button>
                  </div>
                </div>

                <div className="relative">
                  <Search className="absolute top-1/2 left-3 size-3.5 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Cari izin modul..."
                    value={permSearch}
                    onChange={(e) => setPermSearch(e.target.value)}
                    className="h-8 pl-8 text-xs"
                  />
                </div>
              </div>

              {/* Module List */}
              {isPermsLoading ? (
                <div className="flex items-center justify-center p-8 text-muted-foreground text-xs gap-2">
                  <Loader2 className="size-4 animate-spin text-primary" />
                  Memuat daftar hak akses...
                </div>
              ) : Object.keys(groupedPermissions).length === 0 ? (
                <div className="p-6 text-center text-muted-foreground text-xs rounded-lg border bg-muted/20">
                  Tidak ada hak akses yang cocok.
                </div>
              ) : (
                <div className="space-y-4">
                  {Object.entries(groupedPermissions).map(
                    ([moduleName, perms]) => {
                      const ModuleIcon = MODULE_ICONS[moduleName] || KeyRound;
                      const moduleTitle =
                        MODULE_LABELS[moduleName] || moduleName;
                      const selectedCount = perms.filter((p) =>
                        selectedPerms.includes(p.code),
                      ).length;
                      const allInModuleSelected =
                        perms.length > 0 && selectedCount === perms.length;

                      return (
                        <div
                          key={moduleName}
                          className="rounded-lg border bg-card p-3 space-y-2.5"
                        >
                          {/* Module Row Header */}
                          <div className="flex items-center justify-between border-b pb-2">
                            <div className="flex items-center gap-2">
                              <ModuleIcon className="size-4 text-primary" />
                              <span className="font-semibold text-xs text-foreground">
                                {moduleTitle}
                              </span>
                              <span className="text-[10px] text-muted-foreground font-mono">
                                ({selectedCount}/{perms.length})
                              </span>
                            </div>

                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleModule(perms)}
                              className="h-6 px-2 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                            >
                              {allInModuleSelected
                                ? "Batal Modul"
                                : "Pilih Modul"}
                            </Button>
                          </div>

                          {/* Permission Checkboxes Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                            {perms.map((perm) => {
                              const isChecked = selectedPerms.includes(
                                perm.code,
                              );
                              const inputId = `perm-${perm.code}`;

                              return (
                                <label
                                  key={perm.code}
                                  htmlFor={inputId}
                                  className={`flex items-center gap-2.5 p-2 rounded-md border text-xs cursor-pointer transition-colors ${
                                    isChecked
                                      ? "border-primary/40 bg-primary/5 text-foreground"
                                      : "border-border/60 bg-background text-muted-foreground hover:bg-muted/40"
                                  }`}
                                >
                                  <Checkbox
                                    id={inputId}
                                    checked={isChecked}
                                    onCheckedChange={() =>
                                      togglePermission(perm.code)
                                    }
                                  />
                                  <div className="flex flex-col min-w-0 flex-1">
                                    <span className="font-medium text-xs leading-tight text-foreground">
                                      {perm.name}
                                    </span>
                                    <span className="text-[10px] font-mono text-muted-foreground opacity-75">
                                      {perm.code}
                                    </span>
                                  </div>
                                </label>
                              );
                            })}
                          </div>
                        </div>
                      );
                    },
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <SheetFooter className="p-6 pt-4 border-t border-border bg-background shrink-0 flex-col-reverse sm:flex-row gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Batal
            </Button>
            <Button type="submit" disabled={isPending || isSystemRole}>
              {isPending && <Loader2 className="mr-2 size-4 animate-spin" />}
              {isEditing ? "Simpan Perubahan" : "Buat Role Baru"}
            </Button>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  );
}
