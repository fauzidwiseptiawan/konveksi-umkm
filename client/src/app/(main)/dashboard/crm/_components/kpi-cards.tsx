import * as React from "react";
import { ArrowUpRight, TrendingUp, Users, ShoppingBag, DollarSign, Activity } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardAction, CardContent, CardDescription, CardHeader } from "@/components/ui/card";
import type { Customer } from "@/types/entities/customer.types";
import type { Order } from "@/types/entities/order.types";

interface KpiCardsProps {
  customers?: Customer[];
  orders?: Order[];
}

export function KpiCards({ customers = [], orders = [] }: KpiCardsProps) {
  const totalCustomers = customers.length;
  const totalPipelineValue = orders.reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
  const activeOrdersCount = orders.filter(o => !["DELIVERED", "CANCELLED"].includes(o.status)).length;
  const avgOrderValue = orders.length > 0 ? totalPipelineValue / orders.length : 0;

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);

  return (
    <section className="space-y-5">
      <div className="space-y-1">
        <h2 className="text-3xl tracking-tight font-bold">Ringkasan CRM & Pelanggan</h2>
        <p className="text-muted-foreground text-sm">
          Pantau jumlah pelanggan, nilai transaksi pipeline pesanan, serta aktivitas konversi pelanggan konveksi.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5 font-medium">
              <Users className="size-4 text-primary" /> Total Pelanggan
            </CardDescription>
            <CardAction>
              <ArrowUpRight className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-3xl leading-none tracking-tight font-bold">{totalCustomers}</span>
              <Badge
                variant="outline"
                className="border-green-200 bg-green-500/10 text-green-700 dark:border-green-900/40 dark:bg-green-500/15 dark:text-green-300"
              >
                <TrendingUp />
                Aktif
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Pelanggan terdaftar dalam sistem
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5 font-medium">
              <DollarSign className="size-4 text-emerald-500" /> Nilai Transaksi Pipeline
            </CardDescription>
            <CardAction>
              <ArrowUpRight className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-2xl leading-none tracking-tight font-bold text-emerald-600 dark:text-emerald-400">
                {formatCurrency(totalPipelineValue)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Akumulasi nilai pesanan konveksi
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5 font-medium">
              <ShoppingBag className="size-4 text-amber-500" /> Pesanan Aktif
            </CardDescription>
            <CardAction>
              <ArrowUpRight className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-3xl leading-none tracking-tight font-bold">{activeOrdersCount}</span>
              <Badge
                variant="outline"
                className="border-amber-200 bg-amber-500/10 text-amber-700 dark:border-amber-900/40 dark:bg-amber-500/15 dark:text-amber-300"
              >
                Diproses
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground">
              Pesanan berjalan (Pending s/d QC)
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardDescription className="flex items-center gap-1.5 font-medium">
              <Activity className="size-4 text-blue-500" /> Rata-Rata Nilai Order
            </CardDescription>
            <CardAction>
              <ArrowUpRight className="size-4" />
            </CardAction>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center gap-3">
              <span className="text-xl leading-none tracking-tight font-bold text-foreground">
                {formatCurrency(avgOrderValue)}
              </span>
            </div>
            <p className="text-xs text-muted-foreground">
              Nilai transaksi rata-rata per SPK
            </p>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
