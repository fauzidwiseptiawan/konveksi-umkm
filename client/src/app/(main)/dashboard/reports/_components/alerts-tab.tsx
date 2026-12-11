"use client";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { AlertRule, AlertsResponseData } from "@/types/entities/report.types";
import { AlertTriangle, Bell, CheckCircle2, Edit, Sliders } from "lucide-react";

interface AlertsTabProps {
  data?: AlertsResponseData;
  isLoading: boolean;
  onEditRule: (rule: AlertRule) => void;
  canManageAlertRules: boolean;
}

export function AlertsTab({ data, isLoading, onEditRule, canManageAlertRules }: AlertsTabProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-40 rounded-xl" />
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center text-muted-foreground">
        Tidak ada data alert system & aturan peringatan tersedia.
      </Card>
    );
  }

  const { totalActiveAlerts, alerts, rules } = data;

  return (
    <div className="space-y-6">
      {/* Active Alerts List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="size-4 text-amber-500" />
              Notifikasi Peringatan Aktif ({totalActiveAlerts})
            </div>
            {totalActiveAlerts > 0 && (
              <Badge variant="destructive" className="text-[10px]">
                MEMERLUKAN PERHATIAN
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {alerts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-6 text-center text-muted-foreground space-y-2">
              <CheckCircle2 className="size-8 text-emerald-500" />
              <p className="text-xs font-semibold text-foreground">Sistem Berjalan Normal</p>
              <p className="text-xs">Tidak ada peringatan aktif atau masalah kritis saat ini.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {alerts.map((alert, idx) => (
                <div
                  key={alert.type + idx}
                  className="rounded-xl border p-4 bg-linear-to-r from-red-500/5 via-card to-card space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="size-4 text-red-600" />
                      <h4 className="font-bold text-xs text-foreground">{alert.title}</h4>
                    </div>
                    <Badge variant={alert.severity === "HIGH" ? "destructive" : "outline"} className="text-[10px]">
                      {alert.severity}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{alert.message}</p>

                  {alert.items && alert.items.length > 0 && (
                    <div className="mt-2 text-[11px] bg-muted/40 p-2.5 rounded-lg space-y-1">
                      <p className="font-semibold text-foreground">Item Terkait ({alert.items.length}):</p>
                      <div className="flex flex-wrap gap-2 pt-1">
                        {alert.items.map((it) => (
                          <span
                            key={it.id}
                            className="bg-background px-2 py-0.5 rounded-md border font-mono text-[10px]"
                          >
                            {it.name} (Stok: {it.stock} / Min: {it.minStock})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Rules Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <Sliders className="size-4 text-primary" />
            Pengaturan Aturan Peringatan Otomatis (Alert Rules)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {rules.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">
              Belum ada aturan peringatan terkonfigurasi.
            </p>
          ) : (
            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 text-muted-foreground font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Tipe Rule</th>
                    <th className="px-4 py-3 text-center">Threshold</th>
                    <th className="px-4 py-3">Target Role</th>
                    <th className="px-4 py-3 text-center">Status</th>
                    {canManageAlertRules && <th className="px-4 py-3 text-right">Aksi</th>}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {rules.map((rule) => (
                    <tr key={rule.type} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-semibold font-mono text-foreground">{rule.type}</td>
                      <td className="px-4 py-3 text-center font-bold">{rule.threshold}</td>
                      <td className="px-4 py-3 font-medium text-muted-foreground">{rule.targetRole}</td>
                      <td className="px-4 py-3 text-center">
                        {rule.isEnabled ? (
                          <Badge
                            variant="outline"
                            className="text-[10px] border-emerald-500 text-emerald-600 bg-emerald-500/10"
                          >
                            AKTIF
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">
                            NON-AKTIF
                          </Badge>
                        )}
                      </td>
                      {canManageAlertRules && (
                        <td className="px-4 py-3 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEditRule(rule)}
                            className="h-8 px-2 text-xs gap-1"
                          >
                            <Edit className="size-3.5" /> Edit Rule
                          </Button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
