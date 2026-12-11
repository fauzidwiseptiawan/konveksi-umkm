"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Package, Clock, CheckCircle2, Palette, MessageSquare, ArrowRight, TrendingUp, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useCustomerAuthStore } from "@/stores/customer-auth.store";
import { apiClient } from "@/services/api-client";

interface CustomerOrder {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    product: { name: string };
    quantity: number;
  }>;
  design?: { id: string; status: string; publicToken?: string };
}

export default function CustomerDashboardPage() {
  const { customer } = useCustomerAuthStore();
  const [orders, setOrders] = useState<CustomerOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function fetchMyOrders() {
      try {
        const json = await apiClient<any>("/me/orders?limit=5");
        const list = Array.isArray(json.data?.data) ? json.data.data : Array.isArray(json.data) ? json.data : [];
        setOrders(list);
      } catch (err) {
        console.error("Failed to fetch customer orders:", err);
        setOrders([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchMyOrders();
  }, []);

  const safeOrders = Array.isArray(orders) ? orders : [];
  const totalOrders = safeOrders.length;
  const activeOrders = safeOrders.filter((o) => !["DELIVERED", "CANCELLED"].includes(o.status)).length;
  const completedOrders = safeOrders.filter((o) => o.status === "DELIVERED").length;
  const pendingDesigns = safeOrders.filter(
    (o) => o.design && ["PENDING_APPROVAL", "SUBMITTED"].includes(o.design.status),
  ).length;

  return (
    <div className="space-y-6">
      {/* Greeting Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-primary/90 via-primary to-indigo-600 p-6 sm:p-8 text-primary-foreground shadow-lg shadow-primary/20">
        <div className="relative z-10 space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/20 text-xs font-medium backdrop-blur-md">
            <TrendingUp className="size-3.5" /> Portal Pelanggan Konveksi Jaya
          </div>
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Selamat Datang, {customer?.name || "Pelanggan"}!
          </h2>
          <p className="text-sm opacity-90 leading-relaxed">
            Pantau status pengerjaan sablon & konveksi Anda secara real-time, beri persetujuan desain, atau
            konsultasikan produk baru dengan Staf CS kami.
          </p>
          <div className="pt-2 flex flex-wrap gap-3">
            <Button asChild variant="secondary" size="sm" className="font-semibold shadow-sm">
              <Link href="/customer/chat">
                <MessageSquare className="mr-2 size-4" /> Konsultasi & Chat CS
              </Link>
            </Button>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="bg-white/10 text-white border-white/20 hover:bg-white/20"
            >
              <Link href="/customer/orders">
                <Package className="mr-2 size-4" /> Lihat Semua Pesanan
              </Link>
            </Button>
          </div>
        </div>
        {/* Subtle background glow circle */}
        <div className="absolute -right-10 -bottom-10 size-64 rounded-full bg-white/10 blur-2xl pointer-events-none" />
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-border/60 shadow-sm hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Total Pesanan
            </CardTitle>
            <div className="p-2 rounded-lg bg-primary/10 text-primary">
              <Package className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalOrders}</div>
            <p className="text-xs text-muted-foreground mt-1">Riwayat keseluruhan pesanan</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Pesanan Aktif
            </CardTitle>
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
              <Clock className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeOrders}</div>
            <p className="text-xs text-muted-foreground mt-1">Dalam proses produksi / QC</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Approval Desain
            </CardTitle>
            <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
              <Palette className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{pendingDesigns}</div>
            <p className="text-xs text-muted-foreground mt-1">Menunggu persetujuan Anda</p>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-sm hover:shadow-md transition-all">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Pesanan Selesai
            </CardTitle>
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-500">
              <CheckCircle2 className="size-4" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedOrders}</div>
            <p className="text-xs text-muted-foreground mt-1">Telah dikirim & diterima</p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Orders List */}
      <Card className="border-border/60 shadow-sm">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base font-bold">Pesanan Terbaru</CardTitle>
            <CardDescription className="text-xs">Daftar transaksi dan progress produksi terkini</CardDescription>
          </div>
          <Button asChild variant="ghost" size="sm">
            <Link href="/customer/orders">
              Lihat Semua <ArrowRight className="ml-1.5 size-3.5" />
            </Link>
          </Button>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : safeOrders.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground text-sm">
              Belum ada pesanan aktif. Mulai obrolan dengan Staf CS untuk membuat pesanan baru!
            </div>
          ) : (
            <div className="space-y-3">
              {safeOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-xl border border-border/50 bg-card/40 hover:bg-muted/40 transition-all gap-4"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="p-2.5 rounded-lg bg-primary/10 text-primary shrink-0">
                      <Package className="size-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm">{order.orderNumber}</span>
                        <Badge variant="outline" className="text-[10px]">
                          {order.status}
                        </Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {order.items?.map((i) => `${i.product?.name || "Produk"} (${i.quantity} pcs)`).join(", ") ||
                          "Detail pesanan"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0">
                    <span className="font-bold text-sm">
                      Rp {Number(order.totalAmount || 0).toLocaleString("id-ID")}
                    </span>
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/customer/orders`}>Detail</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
