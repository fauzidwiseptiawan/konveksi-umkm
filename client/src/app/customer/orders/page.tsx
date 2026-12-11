"use client";

import { useEffect, useState } from "react";
import { Package, Search, Filter, Loader2, Calendar, FileText, CheckCircle2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { apiClient } from "@/services/api-client";

interface OrderItem {
  id: string;
  product?: { name: string; sku?: string };
  quantity: number;
  unitPrice: number;
  subtotal: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  notes?: string;
  sablonTechnique?: string;
  colorCount?: number;
  items: OrderItem[];
  invoice?: { id: string; invoiceNumber: string; status: string };
  design?: { id: string; status: string; publicToken?: string };
}

export default function CustomerOrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function fetchOrders() {
      try {
        const json = await apiClient<any>("/me/orders");
        const list = Array.isArray(json.data?.data) ? json.data.data : Array.isArray(json.data) ? json.data : [];
        setOrders(list);
      } catch (err) {
        console.error("Failed to fetch customer orders:", err);
        setOrders([]);
      } finally {
        setIsLoading(false);
      }
    }
    fetchOrders();
  }, []);

  const safeOrders = Array.isArray(orders) ? orders : [];
  const filteredOrders = safeOrders.filter((o) => o.orderNumber?.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black tracking-tight">Daftar Pesanan Saya</h2>
          <p className="text-xs text-muted-foreground">
            Lacak progress sablon & konveksi dari tahap desain hingga pengiriman
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full sm:w-64">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              placeholder="Cari nomor order..."
              className="pl-9 h-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-8 animate-spin text-primary" />
        </div>
      ) : filteredOrders.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center py-12 text-center">
            <Package className="size-12 text-muted-foreground mb-3" />
            <p className="font-semibold text-base">Belum Ada Pesanan</p>
            <p className="text-xs text-muted-foreground mt-1 max-w-sm">
              Anda belum memiliki pesanan aktif saat ini. Silakan berkonsultasi dengan CS kami di menu Chat Live.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <Card key={order.id} className="border-border/70 shadow-sm hover:shadow-md transition-all">
              <CardHeader className="p-4 sm:p-6 pb-2 border-b border-border/50 bg-muted/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/10 text-primary">
                    <Package className="size-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-base">{order.orderNumber}</span>
                      <Badge variant="outline" className="text-xs">
                        {order.status}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-muted-foreground mt-0.5">
                      <Calendar className="size-3" />
                      <span>{new Date(order.createdAt).toLocaleDateString("id-ID", { dateStyle: "medium" })}</span>
                    </div>
                  </div>
                </div>
                <div className="text-left sm:text-right">
                  <span className="text-xs text-muted-foreground block">Total Pembayaran</span>
                  <span className="font-extrabold text-base text-primary">
                    Rp {Number(order.totalAmount || 0).toLocaleString("id-ID")}
                  </span>
                </div>
              </CardHeader>

              <CardContent className="p-4 sm:p-6 space-y-4">
                {/* Items */}
                <div className="space-y-2">
                  {order.items?.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between text-xs py-1 border-b border-border/30 last:border-0"
                    >
                      <span className="font-medium">
                        {item.product?.name || "Produk Konveksi"} x {item.quantity} pcs
                      </span>
                      <span className="font-semibold text-muted-foreground">
                        Rp {Number(item.subtotal || 0).toLocaleString("id-ID")}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Additional Spec Info */}
                {(order.sablonTechnique || order.colorCount) && (
                  <div className="flex flex-wrap gap-2 pt-2 border-t border-border/40 text-[11px]">
                    {order.sablonTechnique && (
                      <Badge variant="secondary" className="text-[10px]">
                        Teknik: {order.sablonTechnique}
                      </Badge>
                    )}
                    {order.colorCount && (
                      <Badge variant="secondary" className="text-[10px]">
                        Jumlah Warna: {order.colorCount}
                      </Badge>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
