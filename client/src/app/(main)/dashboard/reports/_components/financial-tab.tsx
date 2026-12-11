"use client";

import * as React from "react";
import { AlertCircle, Clock, DollarSign, FileText, ShieldAlert } from "lucide-react";
import { Cell, Pie, PieChart } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { FinancialReportData } from "@/types/entities/report.types";

interface FinancialTabProps {
  data?: FinancialReportData;
  isLoading: boolean;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const agingChartConfig = {
  amount: { label: "Nominal Piutang", color: "#6366f1" },
} satisfies ChartConfig;

export function FinancialTab({ data, isLoading }: FinancialTabProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center text-muted-foreground">
        Tidak ada data laporan keuangan & AR aging tersedia.
      </Card>
    );
  }

  const { totalUnpaidAR, agingBuckets, unpaidInvoicesCount, agingDetails, summaryText } = data;

  const donutPieData = [
    { name: "Lancar (0-30 Hr)", value: agingBuckets.current0To30Days, fill: "#10b981" },
    { name: "Overdue (31-60 Hr)", value: agingBuckets.overdue31To60Days, fill: "#f59e0b" },
    { name: "Kritis (>60 Hr)", value: agingBuckets.criticalOver60Days, fill: "#ef4444" },
  ].filter((item) => item.value > 0);

  return (
    <div className="space-y-6">
      {/* Backend Summary Callout */}
      {summaryText && (
        <Card className="border-l-4 border-l-purple-500 bg-gradient-to-r from-purple-500/5 via-card to-card">
          <CardContent className="p-3.5 flex items-start gap-3">
            <div className="p-2 rounded-lg bg-purple-500/10 text-purple-600 shrink-0">
              <DollarSign className="size-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-foreground">Ringkasan Analitis Keuangan & AR (Backend Summary)</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{summaryText}</p>
            </div>
          </CardContent>
        </Card>
      )}
      {/* Metric Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Piutang Belum Lunas</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600">
              <DollarSign className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-600">{formatRupiah(totalUnpaidAR)}</div>
            <p className="text-xs text-muted-foreground mt-1">
              Dari <span className="font-semibold text-foreground">{unpaidInvoicesCount} Faktur</span> belum lunas
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Lancar (0 - 30 Hari)</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <Clock className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-emerald-600">{formatRupiah(agingBuckets.current0To30Days)}</div>
            <p className="text-xs text-muted-foreground mt-1">Piutang dalam batas jatuh tempo normal</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Overdue Sedang (31 - 60 Hari)</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <AlertCircle className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-amber-600">{formatRupiah(agingBuckets.overdue31To60Days)}</div>
            <p className="text-xs text-muted-foreground mt-1">Memerlukan penagihan intensif</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Overdue Kritis (&gt; 60 Hari)</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-red-500/10 text-red-600">
              <ShieldAlert className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{formatRupiah(agingBuckets.criticalOver60Days)}</div>
            <p className="text-xs text-muted-foreground mt-1">Bisa dikategori risiko piutang tak tertagih</p>
          </CardContent>
        </Card>
      </div>

      {/* Donut Chart for AR Aging Buckets Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-bold flex items-center justify-between">
            <span>Grafik Distribusi Proporsi Umur Piutang (AR Aging Donut)</span>
            <Badge variant="outline" className="text-[10px]">
              Total: {formatRupiah(totalUnpaidAR)}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center relative pb-6">
          {donutPieData.length === 0 ? (
            <p className="text-xs text-muted-foreground py-10">Tidak ada piutang menggantung pada periode ini.</p>
          ) : (
            <div className="w-full h-64 relative flex items-center justify-center">
              <ChartContainer config={agingChartConfig} className="h-full w-full">
                <PieChart>
                  <Pie
                    data={donutPieData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={65}
                    outerRadius={95}
                    paddingAngle={3}
                  >
                    {donutPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    content={
                      <ChartTooltipContent formatter={(val, name) => [formatRupiah(Number(val)), String(name)]} />
                    }
                  />
                </PieChart>
              </ChartContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-sm font-semibold text-muted-foreground">Outstanding</span>
                <span className="text-lg font-bold text-indigo-600">{formatRupiah(totalUnpaidAR)}</span>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs pt-2">
            {donutPieData.map((item) => (
              <span key={item.name} className="flex items-center gap-1.5 font-medium">
                <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
                {item.name}: <span className="font-bold text-foreground">{formatRupiah(item.value)}</span>
              </span>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AR Aging Details Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <FileText className="size-4 text-primary" />
            Detail Rincian Umur Piutang (AR Aging Details)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {agingDetails.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">
              Tidak ada faktur piutang menggantung/belum lunas.
            </p>
          ) : (
            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 text-muted-foreground font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">No. Faktur</th>
                    <th className="px-4 py-3">Pelanggan</th>
                    <th className="px-4 py-3 text-right">Nilai Faktur</th>
                    <th className="px-4 py-3 text-right">Terbayar</th>
                    <th className="px-4 py-3 text-right">Sisa Piutang</th>
                    <th className="px-4 py-3">Jatuh Tempo</th>
                    <th className="px-4 py-3 text-center">Umur (Hari)</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {agingDetails.map((item) => (
                    <tr key={item.invoiceId} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold text-foreground">{item.invoiceNumber}</td>
                      <td className="px-4 py-3 font-medium">{item.customerName}</td>
                      <td className="px-4 py-3 text-right">{formatRupiah(item.totalAmount)}</td>
                      <td className="px-4 py-3 text-right text-emerald-600">{formatRupiah(item.totalPaid)}</td>
                      <td className="px-4 py-3 text-right font-bold text-red-600">{formatRupiah(item.outstanding)}</td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(item.dueAt).toLocaleDateString("id-ID", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3 text-center">
                        {item.ageDays > 60 ? (
                          <Badge variant="destructive" className="text-[10px]">
                            {item.ageDays} Hari
                          </Badge>
                        ) : item.ageDays > 30 ? (
                          <Badge
                            variant="outline"
                            className="text-[10px] border-amber-500 text-amber-600 bg-amber-500/10"
                          >
                            {item.ageDays} Hari
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[10px]">
                            {item.ageDays} Hari
                          </Badge>
                        )}
                      </td>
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
