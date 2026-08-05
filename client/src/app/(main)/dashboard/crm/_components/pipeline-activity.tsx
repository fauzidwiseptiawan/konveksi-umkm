"use client";

import * as React from "react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { type ChartConfig, ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectGroup, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Order } from "@/types/entities/order.types";

interface PipelineActivityProps {
  orders?: Order[];
}

const pipelineChartConfig = {
  qualified: {
    label: "Jumlah Order",
    color: "var(--chart-2)",
  },
} satisfies ChartConfig;

const axisMonthFormatter = new Intl.DateTimeFormat("id-ID", { month: "short" });
const tooltipMonthFormatter = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" });

export function PipelineActivity({ orders = [] }: PipelineActivityProps) {
  const chartData = React.useMemo(() => {
    // Generate 6 rolling months
    const monthsMap = new Map<string, { date: Date; qualified: number }>();
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      monthsMap.set(key, { date: d, qualified: 0 });
    }

    orders.forEach((order) => {
      if (order.orderedAt) {
        const od = new Date(order.orderedAt);
        const key = `${od.getFullYear()}-${String(od.getMonth() + 1).padStart(2, "0")}`;
        if (monthsMap.has(key)) {
          monthsMap.get(key)!.qualified += 1;
        }
      }
    });

    return Array.from(monthsMap.values()).map((item) => ({
      date: item.date.toISOString(),
      qualified: item.qualified,
    }));
  }, [orders]);

  const totalOrders = orders.length;
  const completedOrders = orders.filter((o) => ["DELIVERED", "READY"].includes(o.status)).length;
  const completionProgress = totalOrders > 0 ? Math.round((completedOrders / totalOrders) * 100) : 0;

  return (
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <Card className="xl:col-span-12 shadow-none">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Tren Alur Order & Penjualan Konveksi</CardTitle>
          <CardAction>
            <Select defaultValue="last-6-months">
              <SelectTrigger size="sm" className="min-w-40 text-xs">
                <SelectValue placeholder="Pilih Rentang" />
              </SelectTrigger>
              <SelectContent>
                <SelectGroup>
                  <SelectItem value="last-6-months">6 Bulan Terakhir</SelectItem>
                </SelectGroup>
              </SelectContent>
            </Select>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
            <ChartContainer config={pipelineChartConfig} className="h-72 w-full lg:col-span-8">
              <BarChart data={chartData} margin={{ left: 0, right: 0, top: 0, bottom: 0 }} barSize={38}>
                <defs>
                  <pattern
                    id="crm-qualified-pattern"
                    width="4"
                    height="4"
                    patternUnits="userSpaceOnUse"
                    patternTransform="rotate(45)"
                  >
                    <rect width="6" height="6" fill="var(--color-qualified)" fillOpacity="0.15" />
                    <line
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="6"
                      stroke="var(--color-qualified)"
                      strokeWidth="1.25"
                      strokeOpacity="0.40"
                    />
                  </pattern>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="0" />
                <XAxis
                  dataKey="date"
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => axisMonthFormatter.format(new Date(String(value)))}
                />
                <YAxis hide />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      hideIndicator
                      labelFormatter={(value) => tooltipMonthFormatter.format(new Date(String(value)))}
                    />
                  }
                />
                <Bar
                  dataKey="qualified"
                  fill="url(#crm-qualified-pattern)"
                  radius={[8, 8, 0, 0]}
                  stroke="var(--color-qualified)"
                  strokeOpacity={0.5}
                  strokeWidth={0.5}
                />
              </BarChart>
            </ChartContainer>

            <div className="flex flex-col gap-5 rounded-lg border bg-muted/30 p-4 lg:col-span-4">
              <div className="flex flex-col gap-1">
                <div className="font-bold text-4xl tabular-nums leading-none">
                  {totalOrders} <span className="font-normal text-base text-muted-foreground">Order</span>
                </div>
                <p className="text-muted-foreground text-xs">Total SPK / pesanan terdaftar pada sistem ERP.</p>
              </div>

              <div className="flex flex-col gap-3 rounded-lg border bg-card p-3">
                <div className="text-[11px] font-semibold text-muted-foreground uppercase tracking-wider">
                  Pesanan Selesai / Siap Kirim
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="font-bold text-2xl tabular-nums leading-none">
                    {completedOrders} <span className="font-normal text-muted-foreground text-xs">SPK Selesai</span>
                  </div>
                  <p className="text-muted-foreground text-xs">
                    {completionProgress}% dari total order telah selesai diproduksi/dikirim.
                  </p>
                </div>

                <div className="flex flex-col gap-2 pt-0.5">
                  <Progress
                    value={completionProgress}
                    className="h-2.5 bg-chart-2/12 *:data-[slot='progress-indicator']:bg-chart-2"
                  />
                  <div className="flex items-center justify-between text-xs">
                    <div className="font-medium tabular-nums">{completedOrders} Selesai</div>
                    <div className="text-muted-foreground tabular-nums">{totalOrders} Total SPK</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
