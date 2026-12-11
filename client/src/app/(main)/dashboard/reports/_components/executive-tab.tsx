"use client";

import * as React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  DollarSign,
  FileText,
  Lightbulb,
  PackageCheck,
  Percent,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { ExecutiveDashboardData } from "@/types/entities/report.types";

interface ExecutiveTabProps {
  data?: ExecutiveDashboardData;
  isLoading: boolean;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const perfChartConfig = {
  fpy: { label: "FPY QC Pass Rate", color: "#10b981" },
  onTime: { label: "On-Time Delivery", color: "#3b82f6" },
  grossMargin: { label: "Gross Margin Rate", color: "#8b5cf6" },
  reject: { label: "Reject Rate", color: "#f59e0b" },
} satisfies ChartConfig;

const financeChartConfig = {
  revenue: { label: "Total Omzet", color: "#10b981" },
  unpaid: { label: "Piutang Belum Lunas", color: "#6366f1" },
  overdue: { label: "Piutang Overdue", color: "#ef4444" },
} satisfies ChartConfig;

export function ExecutiveTab({ data, isLoading }: ExecutiveTabProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-36 rounded-xl" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!data) {
    return <Card className="p-8 text-center text-muted-foreground">Tidak ada data ringkasan eksekutif tersedia.</Card>;
  }

  const { kpis, activeAlertsCount, period, healthStatus = "SEHAT", summaryText, insights = [] } = data;

  const perfPieData = [
    { name: "FPY Pass QC", value: kpis.firstPassYieldPercent, fill: "#10b981" },
    { name: "On-Time Delivery", value: kpis.onTimeCompletionRatePercent, fill: "#3b82f6" },
    { name: "Gross Margin", value: Math.max(0, kpis.grossMarginPercent), fill: "#8b5cf6" },
    { name: "QC Reject Rate", value: kpis.rejectRatePercent, fill: "#f59e0b" },
  ];

  const financeBarData = [
    { category: "Omzet Penjualan", amount: kpis.totalRevenue, fill: "#10b981" },
    { category: "Piutang Belum Lunas", amount: kpis.totalUnpaidAR, fill: "#6366f1" },
    { category: "Piutang Overdue (>30 Hr)", amount: kpis.totalOverdueAR, fill: "#ef4444" },
  ];

  return (
    <div className="space-y-6">
      {/* Dynamic Summary Callout Banner Generated directly from Backend */}
      <Card className="border-l-4 border-l-primary bg-gradient-to-r from-primary/5 via-card to-card">
        <CardHeader className="pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2">
              <FileText className="size-5 text-primary" />
              <CardTitle className="text-base font-bold">
                Ringkasan Eksekutif Keadaan Konveksi (Backend Analysis)
              </CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                variant={healthStatus === "KRITIS" ? "destructive" : healthStatus === "WASPADA" ? "outline" : "default"}
                className={`text-xs font-bold px-3 py-1 ${
                  healthStatus === "WASPADA" ? "border-amber-500 text-amber-600 bg-amber-500/10" : ""
                }`}
              >
                STATUS KESEHATAN: {healthStatus}
              </Badge>
              {activeAlertsCount > 0 && (
                <Badge variant="destructive" className="text-[10px] font-bold animate-pulse">
                  <AlertTriangle className="mr-1 size-3" /> {activeAlertsCount} Alert Perlu Tindakan
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3 pt-2">
          {summaryText && (
            <p className="text-xs leading-relaxed font-medium text-foreground bg-muted/40 p-3 rounded-lg border">
              {summaryText}
            </p>
          )}

          {insights.length > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center gap-1.5 text-xs font-bold text-primary">
                <Lightbulb className="size-4" /> 5 Pilar Insight Utama Analitik:
              </div>
              <div className="grid gap-2 md:grid-cols-2">
                {insights.map((insight, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-2 text-[11px] text-muted-foreground bg-card p-2 rounded-md border"
                  >
                    <span className="font-bold text-primary shrink-0">•</span>
                    <span>{insight}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* KPI Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1: Total Omzet */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Omzet Penjualan</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <DollarSign className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{formatRupiah(kpis.totalRevenue)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Estimasi Margin Kotor:{" "}
              <span
                className={`font-semibold ${kpis.grossMarginPercent >= 0 ? "text-emerald-600" : "text-destructive"}`}
              >
                {kpis.grossMarginPercent}%
              </span>
            </p>
          </CardContent>
        </Card>

        {/* KPI 2: On-Time Completion Rate */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">
              Tingkat Pengiriman Tepat Waktu
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
              <Clock className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{kpis.onTimeCompletionRatePercent}%</div>
            <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden mt-2">
              <div
                className="bg-blue-600 h-full rounded-full transition-all"
                style={{ width: `${Math.min(100, Math.max(0, kpis.onTimeCompletionRatePercent))}%` }}
              />
            </div>
            <p className="text-[11px] text-muted-foreground mt-1">Pesanan selesai sesuai/sebelum deadline</p>
          </CardContent>
        </Card>

        {/* KPI 3: First Pass Yield (FPY) */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">First Pass Yield (FPY) QC</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600">
              <CheckCircle2 className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{kpis.firstPassYieldPercent}%</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              Reject Rate: <span className="font-semibold text-amber-600">{kpis.rejectRatePercent}%</span>
            </p>
          </CardContent>
        </Card>

        {/* KPI 4: Stok Kritis */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Stok Bahan Kritis</CardTitle>
            <div
              className={`flex size-8 items-center justify-center rounded-lg ${
                kpis.criticalStockCount > 0 ? "bg-amber-500/10 text-amber-600" : "bg-muted text-muted-foreground"
              }`}
            >
              <PackageCheck className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{kpis.criticalStockCount} Item</div>
            <p className="text-[11px] text-muted-foreground mt-1">
              {kpis.criticalStockCount > 0 ? "Item berada di bawah stok minimum" : "Semua stok aman"}
            </p>
          </CardContent>
        </Card>

        {/* KPI 5: Total Piutang Outstanding */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Piutang Belum Lunas</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600">
              <DollarSign className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{formatRupiah(kpis.totalUnpaidAR)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Total invoice outstanding aktif</p>
          </CardContent>
        </Card>

        {/* KPI 6: Piutang Overdue (>30 Hari) */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Piutang Jatuh Tempo (Overdue)</CardTitle>
            <div
              className={`flex size-8 items-center justify-center rounded-lg ${
                kpis.totalOverdueAR > 0 ? "bg-red-500/10 text-red-600" : "bg-muted text-muted-foreground"
              }`}
            >
              <ShieldAlert className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold text-red-600">{formatRupiah(kpis.totalOverdueAR)}</div>
            <p className="text-[11px] text-muted-foreground mt-1">Melebihi tanggal jatuh tempo</p>
          </CardContent>
        </Card>

        {/* KPI 7: Estimasi Penggunaan Material */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Estimasi Penggunaan Material</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-teal-500/10 text-teal-600">
              <Percent className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{kpis.estimatedMaterialUnitsUsed} Unit</div>
            <p className="text-[11px] text-muted-foreground mt-1">Kebutuhan unit material terakumulasi</p>
          </CardContent>
        </Card>

        {/* KPI 8: Active Alert Count */}
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Notifikasi Alert System</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-orange-500/10 text-orange-600">
              <AlertTriangle className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-xl font-bold">{activeAlertsCount} Alert</div>
            <p className="text-[11px] text-muted-foreground mt-1">Perlu pemantauan tim operasional</p>
          </CardContent>
        </Card>
      </div>

      {/* Visual Charts Grid: Donut + Horizontal Bar */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* Chart 1: Donut Market/Quality Distribution */}
        <Card className="md:col-span-5 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Proporsi Indikator Keberhasilan (%)</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center relative pb-4">
            <ChartContainer config={perfChartConfig} className="h-64 w-full">
              <PieChart>
                <Pie
                  data={perfPieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={3}
                >
                  {perfPieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Pie>
                <ChartTooltip content={<ChartTooltipContent formatter={(val, name) => [`${val}%`, String(name)]} />} />
              </PieChart>
            </ChartContainer>
            <div className="flex flex-wrap items-center justify-center gap-3 text-[11px] pt-1">
              {perfPieData.map((item) => (
                <span key={item.name} className="flex items-center gap-1.5 font-medium">
                  <span className="size-2.5 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
                  {item.name} ({item.value}%)
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Perbandingan Keuangan Horizontal Bar Chart */}
        <Card className="md:col-span-7">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Perbandingan Keuangan (Layout Horizontal)</CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={financeChartConfig} className="h-64 w-full">
              <BarChart
                layout="vertical"
                data={financeBarData}
                margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
                barSize={24}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `Rp${(v / 1000000).toFixed(0)}Jt`}
                />
                <YAxis
                  dataKey="category"
                  type="category"
                  tickLine={false}
                  axisLine={false}
                  width={130}
                  className="text-[11px] font-medium"
                />
                <ChartTooltip
                  content={<ChartTooltipContent formatter={(val) => [formatRupiah(Number(val)), "Nominal"]} />}
                />
                <Bar dataKey="amount" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
