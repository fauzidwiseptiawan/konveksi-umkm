"use client";

import * as React from "react";
import { CheckCircle2, Clock, Layers, ListChecks, PlayCircle, ShieldCheck } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { ProductionReportData } from "@/types/entities/report.types";

interface ProductionTabProps {
  data?: ProductionReportData;
  isLoading: boolean;
}

const STAGE_LABELS: Record<string, string> = {
  PATTERN_CUTTING: "Pemotongan Pola",
  SEWING: "Penjahitan (Sewing)",
  EMBROIDERY_PRINTING: "Bordir & Sablon",
  QC_CHECK: "QC Check / Inspeksi",
  FINISHING_PACKAGING: "Finishing & Pack",
};

const statusColors = {
  done: "#10b981", // Emerald
  inProgress: "#3b82f6", // Blue
  pending: "#f59e0b", // Amber
};

const donutChartConfig = {
  done: { label: "Selesai", color: statusColors.done },
  inProgress: { label: "Dalam Proses", color: statusColors.inProgress },
  pending: { label: "Pending", color: statusColors.pending },
} satisfies ChartConfig;

const stageChartConfig = {
  done: { label: "Selesai", color: statusColors.done },
  inProgress: { label: "Dalam Proses", color: statusColors.inProgress },
  pending: { label: "Pending", color: statusColors.pending },
} satisfies ChartConfig;

export function ProductionTab({ data, isLoading }: ProductionTabProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-12">
          <Skeleton className="md:col-span-5 h-72 rounded-xl" />
          <Skeleton className="md:col-span-7 h-72 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return <Card className="p-8 text-center text-muted-foreground">Tidak ada data laporan produksi tersedia.</Card>;
  }

  const { totalOrdersEvaluated, avgCycleTimeHours, stageSummary, summaryText } = data;
  const stages = Object.entries(stageSummary);

  // Calculate global status accumulators
  let globalDone = 0;
  let globalInProgress = 0;
  let globalPending = 0;

  const horizontalStageData = stages.map(([stageKey, counts]) => {
    globalDone += counts.done;
    globalInProgress += counts.inProgress;
    globalPending += counts.pending;

    return {
      stageName: STAGE_LABELS[stageKey] || stageKey,
      done: counts.done,
      inProgress: counts.inProgress,
      pending: counts.pending,
      total: counts.total,
    };
  });

  const totalLogItems = globalDone + globalInProgress + globalPending;
  const overallCompletionRate = totalLogItems > 0 ? Math.round((globalDone / totalLogItems) * 100) : 100;

  const donutData = [
    { name: "Selesai", value: globalDone, fill: statusColors.done },
    { name: "Dalam Proses", value: globalInProgress, fill: statusColors.inProgress },
    { name: "Pending", value: globalPending, fill: statusColors.pending },
  ].filter((item) => item.value > 0);

  return (
    <div className="space-y-6">
      {/* Backend Summary Callout */}
      {summaryText && (
        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-500/5 via-card to-card">
          <CardContent className="p-3.5 flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-500/10 text-blue-600 shrink-0">
              <ShieldCheck className="size-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-foreground">Ringkasan Analitis Produksi (Backend Summary)</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{summaryText}</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Top Stat Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Order Dievaluasi</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
              <Layers className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrdersEvaluated} Order</div>
            <p className="text-xs text-muted-foreground mt-1">Dalam rentang periode yang difilter</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Rata-rata Cycle Time Produksi</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <Clock className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{avgCycleTimeHours} Jam</div>
            <p className="text-xs text-muted-foreground mt-1">Durasi rata-rata dari order s/d siap kirim</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">
              Tingkat Penyelesaian Log Produksi
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <ShieldCheck className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-emerald-600">{overallCompletionRate}%</span>
              <Badge variant="outline" className="border-emerald-500/30 text-emerald-600 bg-emerald-500/10 text-[10px]">
                {globalDone} dari {totalLogItems} Tahap Selesai
              </Badge>
            </div>
            <div className="w-full bg-secondary h-1.5 rounded-full overflow-hidden mt-2">
              <div
                className="bg-emerald-500 h-full rounded-full transition-all"
                style={{ width: `${overallCompletionRate}%` }}
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visual Charts Grid: Donut + Horizontal Stacked Stage Bar */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* Chart 1: Donut Distribution Overall Status (Donut Chart) */}
        <Card className="md:col-span-5 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-sm font-bold flex items-center justify-between">
              <span>Distribusi Status Produksi & QC</span>
              <Badge variant="secondary" className="text-[10px] font-mono">
                {totalLogItems} Total Task
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center relative pb-6">
            {donutData.length === 0 ? (
              <p className="text-xs text-muted-foreground py-10">Belum ada data status produksi.</p>
            ) : (
              <div className="w-full h-64 relative flex items-center justify-center">
                <ChartContainer config={donutChartConfig} className="h-full w-full">
                  <PieChart>
                    <Pie
                      data={donutData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={90}
                      paddingAngle={3}
                      strokeWidth={2}
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.fill} />
                      ))}
                    </Pie>
                    <ChartTooltip
                      content={<ChartTooltipContent formatter={(val, name) => [`${val} Task`, String(name)]} />}
                    />
                  </PieChart>
                </ChartContainer>

                {/* Donut Center Label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-bold tracking-tight text-foreground">{overallCompletionRate}%</span>
                  <span className="text-[10px] text-muted-foreground font-semibold">Tercapai</span>
                </div>
              </div>
            )}

            {/* Custom Interactive Legend */}
            <div className="flex items-center justify-center gap-4 text-xs pt-2">
              <span className="flex items-center gap-1.5 font-medium">
                <span className="size-2.5 rounded-full bg-emerald-500" /> Selesai ({globalDone})
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="size-2.5 rounded-full bg-blue-500" /> Proses ({globalInProgress})
              </span>
              <span className="flex items-center gap-1.5 font-medium">
                <span className="size-2.5 rounded-full bg-amber-500" /> Pending ({globalPending})
              </span>
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Horizontal Bar Chart per Stage (Sangat Mudah Dibaca oleh User) */}
        <Card className="md:col-span-7">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Progress Tahap Produksi (Horizontal Layout)</CardTitle>
          </CardHeader>
          <CardContent>
            {horizontalStageData.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-10">
                Belum ada data tahap produksi pada periode ini.
              </p>
            ) : (
              <ChartContainer config={stageChartConfig} className="h-72 w-full">
                <BarChart
                  layout="vertical"
                  data={horizontalStageData}
                  margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
                  barSize={18}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis type="number" tickLine={false} axisLine={false} />
                  <YAxis
                    dataKey="stageName"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={110}
                    className="text-[11px] font-medium"
                  />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="done" stackId="a" fill={statusColors.done} radius={[0, 0, 0, 0]} name="Selesai" />
                  <Bar
                    dataKey="inProgress"
                    stackId="a"
                    fill={statusColors.inProgress}
                    radius={[0, 0, 0, 0]}
                    name="Dalam Proses"
                  />
                  <Bar dataKey="pending" stackId="a" fill={statusColors.pending} radius={[0, 4, 4, 0]} name="Pending" />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Stage Summary Breakdown Cards List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <ListChecks className="size-4 text-primary" />
            Rincian Log Pengerjaan Tahap Produksi & QC Check
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stages.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">
              Belum ada log tahap produksi yang tercatat pada periode ini.
            </p>
          ) : (
            <div className="space-y-4">
              {stages.map(([stageKey, counts]) => {
                const label = STAGE_LABELS[stageKey] || stageKey;
                const donePercent = counts.total > 0 ? Math.round((counts.done / counts.total) * 100) : 0;
                const inProgressPercent = counts.total > 0 ? Math.round((counts.inProgress / counts.total) * 100) : 0;

                return (
                  <div
                    key={stageKey}
                    className="rounded-xl border p-4 space-y-2 bg-card hover:bg-muted/20 transition-colors"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <h4 className="text-xs font-bold text-foreground">{label}</h4>
                      <div className="flex items-center gap-3 text-[11px]">
                        <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                          <CheckCircle2 className="size-3.5" /> {counts.done} Selesai
                        </span>
                        <span className="flex items-center gap-1 text-blue-600 font-semibold">
                          <PlayCircle className="size-3.5" /> {counts.inProgress} Berjalan
                        </span>
                        <span className="font-semibold text-amber-600">{counts.pending} Pending</span>
                        <span className="font-bold text-foreground bg-muted px-2 py-0.5 rounded-md">
                          Total: {counts.total} Task
                        </span>
                      </div>
                    </div>

                    <div className="w-full bg-secondary h-2.5 rounded-full overflow-hidden flex">
                      <div
                        className="bg-emerald-500 h-full transition-all"
                        style={{ width: `${donePercent}%` }}
                        title={`Selesai: ${donePercent}%`}
                      />
                      <div
                        className="bg-blue-500 h-full transition-all"
                        style={{ width: `${inProgressPercent}%` }}
                        title={`Dalam Proses: ${inProgressPercent}%`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
