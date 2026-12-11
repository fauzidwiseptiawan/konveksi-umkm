"use client";

import * as React from "react";
import { AlertTriangle, Boxes, Trash2 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { InventoryReportData } from "@/types/entities/report.types";

interface InventoryTabProps {
  data?: InventoryReportData;
  isLoading: boolean;
}

const inventoryChartConfig = {
  currentStock: { label: "Stok Saat Ini", color: "#ef4444" },
  minStock: { label: "Stok Minimum", color: "#64748b" },
} satisfies ChartConfig;

export function InventoryTab({ data, isLoading }: InventoryTabProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center text-muted-foreground">Tidak ada data laporan inventaris & stok tersedia.</Card>
    );
  }

  const { totalRawMaterialTypes, criticalItemsCount, criticalItems, totalWasteQtyRecorded, summaryText } = data;

  const chartData = criticalItems.slice(0, 6).map((item) => ({
    name: item.name.length > 15 ? `${item.name.substring(0, 15)}...` : item.name,
    currentStock: item.currentStock,
    minStock: item.minStock,
  }));

  return (
    <div className="space-y-6">
      {/* Backend Summary Callout */}
      {summaryText && (
        <Card className="border-l-4 border-l-indigo-500 bg-gradient-to-r from-indigo-500/5 via-card to-card">
          <CardContent className="p-3.5 flex items-start gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-600 shrink-0">
              <Boxes className="size-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-foreground">
                Ringkasan Analitis Material & Stok (Backend Summary)
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{summaryText}</p>
            </div>
          </CardContent>
        </Card>
      )}
      {/* Top Metric Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Jenis Bahan Baku</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600">
              <Boxes className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalRawMaterialTypes} SKU</div>
            <p className="text-xs text-muted-foreground mt-1">Jenis material terdaftar dalam master data</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">
              Bahan Baku Stok Kritis / Habis
            </CardTitle>
            <div
              className={`flex size-8 items-center justify-center rounded-lg ${
                criticalItemsCount > 0 ? "bg-red-500/10 text-red-600" : "bg-emerald-500/10 text-emerald-600"
              }`}
            >
              <AlertTriangle className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${criticalItemsCount > 0 ? "text-red-600" : "text-foreground"}`}>
              {criticalItemsCount} Item
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {criticalItemsCount > 0 ? "Memerlukan restock segera" : "Stok memenuhi batas minimum"}
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">
              Total Waste / Buangan Terpangkas
            </CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-600">
              <Trash2 className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalWasteQtyRecorded} Qty</div>
            <p className="text-xs text-muted-foreground mt-1">Mutasi stok berkategori WASTE pada periode ini</p>
          </CardContent>
        </Card>
      </div>

      {/* Horizontal Bar Chart for Critical Items comparison */}
      {chartData.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-bold">
              Perbandingan Stok Saat Ini vs Minimum (Layout Horizontal)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ChartContainer config={inventoryChartConfig} className="h-64 w-full">
              <BarChart
                layout="vertical"
                data={chartData}
                margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
                barSize={16}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis
                  dataKey="name"
                  type="category"
                  tickLine={false}
                  axisLine={false}
                  width={120}
                  className="text-[11px] font-medium"
                />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Bar
                  dataKey="currentStock"
                  fill={inventoryChartConfig.currentStock.color}
                  radius={[0, 4, 4, 0]}
                  name="Stok Saat Ini"
                />
                <Bar
                  dataKey="minStock"
                  fill={inventoryChartConfig.minStock.color}
                  radius={[0, 4, 4, 0]}
                  name="Stok Minimum"
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      )}

      {/* Critical Stock Table */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-semibold flex items-center gap-2">
            <AlertTriangle className="size-4 text-amber-500" />
            Daftar Bahan Baku Berstatus Kritis / Habis
          </CardTitle>
        </CardHeader>
        <CardContent>
          {criticalItems.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-6">
              Selamat! Tidak ada stok bahan baku yang berada di bawah ambang minimum.
            </p>
          ) : (
            <div className="overflow-x-auto border rounded-xl">
              <table className="w-full text-xs text-left">
                <thead className="bg-muted/50 text-muted-foreground font-semibold uppercase text-[10px]">
                  <tr>
                    <th className="px-4 py-3">Kode SKU</th>
                    <th className="px-4 py-3">Nama Material</th>
                    <th className="px-4 py-3 text-right">Stok Saat Ini</th>
                    <th className="px-4 py-3 text-right">Stok Minimum</th>
                    <th className="px-4 py-3">Satuan</th>
                    <th className="px-4 py-3 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {criticalItems.map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30 transition-colors">
                      <td className="px-4 py-3 font-mono font-semibold">{item.code}</td>
                      <td className="px-4 py-3 font-medium text-foreground">{item.name}</td>
                      <td className="px-4 py-3 text-right font-bold text-red-600">{item.currentStock}</td>
                      <td className="px-4 py-3 text-right font-medium">{item.minStock}</td>
                      <td className="px-4 py-3 text-muted-foreground">{item.unit}</td>
                      <td className="px-4 py-3 text-center">
                        {item.status === "OUT_OF_STOCK" ? (
                          <Badge variant="destructive" className="text-[10px]">
                            STOK HABIS
                          </Badge>
                        ) : (
                          <Badge
                            variant="outline"
                            className="text-[10px] border-amber-500 text-amber-600 bg-amber-500/10"
                          >
                            KRITIS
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
