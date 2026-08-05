"use client";

import * as React from "react";
import Link from "next/link";
import { format } from "date-fns";
import { id as localeID } from "date-fns/locale";
import { CalendarDays, Clock, Package } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Order } from "@/types/entities/order.types";

interface TaskRemindersProps {
  orders?: Order[];
}

export function TaskReminders({ orders = [] }: TaskRemindersProps) {
  const upcomingOrders = React.useMemo(() => {
    return orders
      .filter((o) => o.deadline && !["DELIVERED", "CANCELLED"].includes(o.status))
      .sort((a, b) => new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime())
      .slice(0, 3);
  }, [orders]);

  const currentMonthOrders = orders.length;
  const targetMonthlyGoal = Math.max(20, currentMonthOrders + 5);
  const progressPercentage = Math.min(100, Math.round((currentMonthOrders / targetMonthlyGoal) * 100));

  const totalBars = 36;
  const activeBars = Math.round((progressPercentage / 100) * totalBars);

  return (
    <section className="grid grid-cols-1 gap-4 xl:grid-cols-12">
      <Card className="xl:col-span-8 shadow-none">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Tenggat Pengiriman Mendatang</CardTitle>
          <CardAction>
            <Button variant="outline" size="sm" asChild>
              <Link href="/dashboard/calendar">
                <CalendarDays className="size-4 mr-1.5" />
                Buka Kalender
              </Link>
            </Button>
          </CardAction>
        </CardHeader>
        <CardContent>
          {upcomingOrders.length > 0 ? (
            <div className="space-y-2">
              {upcomingOrders.map((order) => (
                <div
                  key={order.id}
                  className="flex items-center justify-between rounded-lg border bg-muted/30 p-2.5 text-xs"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex size-8 items-center justify-center rounded-md bg-primary/10 text-primary font-bold">
                      <Package className="size-4" />
                    </div>
                    <div>
                      <span className="font-bold text-foreground text-sm block">
                        {order.orderNumber} - {order.customer?.name ?? "Pelanggan"}
                      </span>
                      <span className="text-muted-foreground text-xs">
                        Teknik Sablon: {order.sablonTechnique || "Standar"}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-right">
                    <div>
                      <span className="font-semibold text-xs flex items-center gap-1 justify-end text-amber-600 dark:text-amber-400">
                        <Clock className="size-3" />
                        {order.deadline
                          ? format(new Date(order.deadline), "dd MMM yyyy", { locale: localeID })
                          : "-"}
                      </span>
                      <Badge variant="outline" className="text-[10px] mt-0.5 px-1.5 py-0">
                        {order.status}
                      </Badge>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex h-20 items-center justify-center text-xs text-muted-foreground italic border rounded-lg">
              Belum ada tenggat pengiriman pesanan terdekat.
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="xl:col-span-4 shadow-none">
        <CardHeader>
          <CardTitle className="text-xl font-bold">Target Pesanan Bulanan</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-2">
          <div className="flex items-end justify-between gap-3">
            <div className="font-bold text-3xl tabular-nums leading-none">
              {currentMonthOrders} <span className="font-normal text-sm text-muted-foreground">pesanan</span>
            </div>
            <div className="text-muted-foreground text-xs tabular-nums">
              Target: {targetMonthlyGoal} SPK
            </div>
          </div>
          <div className="flex h-8 w-full items-end gap-0.5 my-1">
            {Array.from({ length: totalBars }).map((_, index) => (
              <div key={index} className="flex flex-1 justify-center">
                <div
                  className={cn(
                    "h-8 w-1 rounded-full",
                    index < activeBars ? "bg-primary" : "bg-muted-foreground/20"
                  )}
                />
              </div>
            ))}
          </div>
          <p className="text-muted-foreground text-xs">
            {progressPercentage}% dari target pesanan konveksi bulan ini tercapai.
          </p>
        </CardContent>
      </Card>
    </section>
  );
}
