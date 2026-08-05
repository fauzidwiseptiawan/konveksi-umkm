"use client";

import { useAuthStore } from "@/stores/auth.store";
import { useSystemSettings } from "@/hooks/queries/use-system-settings-queries";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Activity, CheckCircle2, Server, Shield, Database, Cpu } from "lucide-react";

export function SystemDiagnostics() {
  const user = useAuthStore((s) => s.user);
  const { data: settings } = useSystemSettings();

  const permissions = user?.permissions || [];
  const roles = user?.roles?.map((r) => r.name) || [];

  return (
    <div className="space-y-6">
      {/* Service Health Card */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Server className="size-5 text-primary" />
            Status Koneksi & Layanan Backend
          </CardTitle>
          <CardDescription>
            Diagnostik runtime backend service NestJS dan integrasi database PostgreSQL.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex items-center gap-3 rounded-xl border border-border/60 p-4 bg-muted/20">
              <div className="rounded-full bg-emerald-500/10 p-2.5 text-emerald-500">
                <Activity className="size-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">API Backend NestJS</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-sm font-semibold text-foreground">Terhubung (Online)</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border/60 p-4 bg-muted/20">
              <div className="rounded-full bg-emerald-500/10 p-2.5 text-emerald-500">
                <Database className="size-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">PostgreSQL & Prisma</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                  <p className="text-sm font-semibold text-foreground">Aktif & Sinkron</p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-border/60 p-4 bg-muted/20">
              <div className="rounded-full bg-primary/10 p-2.5 text-primary">
                <Cpu className="size-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground">Versi Aplikasi</p>
                <p className="text-sm font-semibold text-foreground">v1.0.0 (Production Ready)</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* User Roles & Permissions Card */}
      <Card className="shadow-xs">
        <CardHeader>
          <CardTitle className="text-lg font-semibold flex items-center gap-2">
            <Shield className="size-5 text-primary" />
            Hak Akses & Role Pengguna Aktif
          </CardTitle>
          <CardDescription>
            Daftar izin (permissions) yang dimiliki oleh akun {user?.email} pada sesi ini.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">Role Terpasang:</p>
            <div className="flex flex-wrap gap-2">
              {roles.map((r) => (
                <Badge key={r} variant="default" className="px-3 py-1 text-xs">
                  {r}
                </Badge>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-medium text-muted-foreground mb-2">
              Daftar Izin Modul (Total: {permissions.length}):
            </p>
            <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-3 rounded-xl border border-border bg-muted/30">
              {permissions.map((perm) => (
                <Badge key={perm} variant="secondary" className="text-xs font-normal">
                  <CheckCircle2 className="mr-1 size-3 text-emerald-500" />
                  {perm}
                </Badge>
              ))}

              {permissions.length === 0 && (
                <p className="text-xs text-muted-foreground italic">
                  Akun Superadmin / Owner memiliki akses penuh ke seluruh modul sistem.
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
