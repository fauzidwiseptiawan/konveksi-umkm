"use client";

import * as React from "react";
import { DollarSign, Package, Repeat, ShoppingBag, Trophy, Users } from "lucide-react";
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, XAxis, YAxis } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import type { SalesReportData } from "@/types/entities/report.types";

interface SalesTabProps {
  data?: SalesReportData;
  isLoading: boolean;
}

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

const productPalette = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ec4899"];

const salesChartConfig = {
  totalQty: { label: "Jumlah Qty (pcs)", color: "#10b981" },
} satisfies ChartConfig;

const customerChartConfig = {
  totalSpent: { label: "Total Belanja", color: "#8b5cf6" },
} satisfies ChartConfig;

export function SalesTab({ data, isLoading }: SalesTabProps) {
  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 md:grid-cols-12">
          <Skeleton className="md:col-span-5 h-64 rounded-xl" />
          <Skeleton className="md:col-span-7 h-64 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <Card className="p-8 text-center text-muted-foreground">
        Tidak ada data laporan penjualan & customer tersedia.
      </Card>
    );
  }

  const {
    totalOrders,
    totalRevenue,
    averageOrderValue,
    repeatCustomerRatePercent,
    topProducts,
    topCustomers,
    summaryText,
  } = data;

  const productDonutData = topProducts.slice(0, 5).map((p, idx) => ({
    name: p.name,
    value: p.totalQty,
    fill: productPalette[idx % productPalette.length],
  }));

  const customerHorizontalData = topCustomers.slice(0, 5).map((c) => ({
    name: c.name.length > 15 ? `${c.name.substring(0, 15)}...` : c.name,
    totalSpent: c.totalSpent,
    orderCount: c.orderCount,
  }));

  return (
    <div className="space-y-6">
      {/* Backend Summary Callout */}
      {summaryText && (
        <Card className="border-l-4 border-l-emerald-500 bg-gradient-to-r from-emerald-500/5 via-card to-card">
          <CardContent className="p-3.5 flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-600 shrink-0">
              <ShoppingBag className="size-4" />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-bold text-foreground">Ringkasan Analitis Penjualan (Backend Summary)</h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{summaryText}</p>
            </div>
          </CardContent>
        </Card>
      )}
      {/* Metrics Row */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Order Terproses</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600">
              <ShoppingBag className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders} Pesanan</div>
            <p className="text-xs text-muted-foreground mt-1">Order berstatus bukan CANCELLED</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Total Omzet Penjualan</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600">
              <DollarSign className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatRupiah(totalRevenue)}</div>
            <p className="text-xs text-muted-foreground mt-1">Akumulasi nilai total pesanan</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Average Order Value (AOV)</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-purple-500/10 text-purple-600">
              <Trophy className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatRupiah(averageOrderValue)}</div>
            <p className="text-xs text-muted-foreground mt-1">Rata-rata nilai per 1 transaksi order</p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-md transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground">Repeat Customer Rate</CardTitle>
            <div className="flex size-8 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-600">
              <Repeat className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{repeatCustomerRatePercent}%</div>
            <p className="text-xs text-muted-foreground mt-1">Pelanggan yang memesan &gt; 1 kali</p>
          </CardContent>
        </Card>
      </div>

      {/* Visual Charts Grid: Donut Top Products + Horizontal Top Customers */}
      <div className="grid gap-6 md:grid-cols-12">
        {/* Chart 1: Donut Top Products Market Share */}
        <Card className="md:col-span-5 flex flex-col justify-between">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Pangsa Pasar Top Produk (Qty Pcs)</CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col items-center justify-center relative pb-4">
            {productDonutData.length === 0 ? (
              <p className="text-xs text-muted-foreground py-10">Belum ada data penjualan produk.</p>
            ) : (
              <ChartContainer config={salesChartConfig} className="h-60 w-full">
                <PieChart>
                  <Pie
                    data={productDonutData}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={55}
                    outerRadius={80}
                    paddingAngle={3}
                  >
                    {productDonutData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.fill} />
                    ))}
                  </Pie>
                  <ChartTooltip
                    content={<ChartTooltipContent formatter={(val, name) => [`${val} pcs`, String(name)]} />}
                  />
                </PieChart>
              </ChartContainer>
            )}
            <div className="flex flex-wrap items-center justify-center gap-2 text-[11px] pt-1">
              {productDonutData.map((item) => (
                <span key={item.name} className="flex items-center gap-1.5 font-medium">
                  <span className="size-2 rounded-full shrink-0" style={{ backgroundColor: item.fill }} />
                  {item.name} ({item.value} pcs)
                </span>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Top 5 Customers Horizontal Bar Chart */}
        <Card className="md:col-span-7">
          <CardHeader>
            <CardTitle className="text-sm font-bold">Top 5 Pelanggan Teratas (Total Transaksi Belanja)</CardTitle>
          </CardHeader>
          <CardContent>
            {customerHorizontalData.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-10">Belum ada data transaksi customer.</p>
            ) : (
              <ChartContainer config={customerChartConfig} className="h-60 w-full">
                <BarChart
                  layout="vertical"
                  data={customerHorizontalData}
                  margin={{ top: 10, right: 20, left: 30, bottom: 0 }}
                  barSize={20}
                >
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                  <XAxis
                    type="number"
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v) => `Rp${(v / 1000000).toFixed(0)}Jt`}
                  />
                  <YAxis
                    dataKey="name"
                    type="category"
                    tickLine={false}
                    axisLine={false}
                    width={110}
                    className="text-[11px] font-medium"
                  />
                  <ChartTooltip
                    content={<ChartTooltipContent formatter={(val) => [formatRupiah(Number(val)), "Total Belanja"]} />}
                  />
                  <Bar dataKey="totalSpent" fill={customerChartConfig.totalSpent.color} radius={[0, 4, 4, 0]} />
                </BarChart>
              </ChartContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Top Tables Grid */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Top Products Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Package className="size-4 text-primary" />
              Top Produk Terlaris (Berdasarkan Qty)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topProducts.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">
                Belum ada data penjualan produk pada periode ini.
              </p>
            ) : (
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground font-semibold uppercase text-[10px]">
                    <tr>
                      <th className="px-3 py-2.5">#</th>
                      <th className="px-3 py-2.5">Produk</th>
                      <th className="px-3 py-2.5 text-right">Total Qty</th>
                      <th className="px-3 py-2.5 text-right">Nilai Penjualan</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {topProducts.map((p, idx) => (
                      <tr key={p.sku + idx} className="hover:bg-muted/30 transition-colors">
                        <td className="px-3 py-2.5 font-bold text-muted-foreground">{idx + 1}</td>
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-foreground">{p.name}</p>
                          <p className="text-[10px] text-muted-foreground font-mono">{p.sku}</p>
                        </td>
                        <td className="px-3 py-2.5 text-right font-bold text-primary">{p.totalQty} pcs</td>
                        <td className="px-3 py-2.5 text-right font-semibold">{formatRupiah(p.totalRevenue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Top Customers Table */}
        <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold flex items-center gap-2">
              <Users className="size-4 text-emerald-600" />
              Top Pelanggan Teratas (Berdasarkan Total Transaksi)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {topCustomers.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-6">
                Belum ada data transaksi pelanggan pada periode ini.
              </p>
            ) : (
              <div className="overflow-x-auto border rounded-xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-muted/50 text-muted-foreground font-semibold uppercase text-[10px]">
                    <tr>
                      <th className="px-3 py-2.5">#</th>
                      <th className="px-3 py-2.5">Pelanggan</th>
                      <th className="px-3 py-2.5 text-center">Jumlah Order</th>
                      <th className="px-3 py-2.5 text-right">Total Belanja</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {topCustomers.map((c, idx) => (
                      <tr key={c.name + idx} className="hover:bg-muted/30 transition-colors">
                        <td className="px-3 py-2.5 font-bold text-muted-foreground">{idx + 1}</td>
                        <td className="px-3 py-2.5">
                          <p className="font-semibold text-foreground">{c.name}</p>
                          <p className="text-[10px] text-muted-foreground font-mono">{c.phone || "-"}</p>
                        </td>
                        <td className="px-3 py-2.5 text-center font-semibold">{c.orderCount} Order</td>
                        <td className="px-3 py-2.5 text-right font-bold text-emerald-600">
                          {formatRupiah(c.totalSpent)}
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
    </div>
  );
}
