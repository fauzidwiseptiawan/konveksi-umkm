import * as React from "react";
import { AlertTriangle, CalendarCheck, Clock, Factory } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import type { Order } from "@/types/entities/order.types";

interface CalendarKpiCardsProps {
  orders: Order[];
}

export function CalendarKpiCards({ orders }: CalendarKpiCardsProps) {
  const now = new Date();

  const metrics = React.useMemo(() => {
    if (!orders || !Array.isArray(orders)) {
      return { totalMonth: 0, overdue: 0, urgent: 0, activeProduction: 0 };
    }

    let overdue = 0;
    let urgent = 0;
    let activeProduction = 0;

    orders.forEach((order) => {
      // Aktif produksi
      if (order.status === "IN_PRODUCTION" || order.status === "QC") {
        activeProduction++;
      }

      // Check deadline
      if (order.deadline && !["DELIVERED", "CANCELLED"].includes(order.status)) {
        const deadlineDate = new Date(order.deadline);
        const diffTime = deadlineDate.getTime() - now.getTime();
        const diffDays = diffTime / (1000 * 3600 * 24);

        if (diffDays < 0) {
          overdue++;
        } else if (diffDays <= 3) {
          urgent++;
        }
      }
    });

    return {
      totalMonth: orders.length,
      overdue,
      urgent,
      activeProduction,
    };
  }, [orders, now]);

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Card className="shadow-none">
        <CardContent className="flex items-center gap-3 p-4">
          <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <CalendarCheck className="size-5" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-medium">Total Jadwal Order</p>
            <p className="text-xl font-bold">{metrics.totalMonth}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardContent className="flex items-center gap-3 p-4">
          <div className="flex size-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
            <Clock className="size-5" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-medium">Mendekati Deadline (&le; 3 Hari)</p>
            <p className="text-amber-600 text-xl font-bold dark:text-amber-400">{metrics.urgent}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardContent className="flex items-center gap-3 p-4">
          <div className="flex size-10 items-center justify-center rounded-lg bg-destructive/10 text-destructive">
            <AlertTriangle className="size-5" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-medium">Deadline Terlewat (Overdue)</p>
            <p className="text-destructive text-xl font-bold">{metrics.overdue}</p>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-none">
        <CardContent className="flex items-center gap-3 p-4">
          <div className="flex size-10 items-center justify-center rounded-lg bg-blue-500/10 text-blue-500">
            <Factory className="size-5" />
          </div>
          <div>
            <p className="text-muted-foreground text-xs font-medium">Aktif Dalam Produksi</p>
            <p className="text-blue-600 text-xl font-bold dark:text-blue-400">{metrics.activeProduction}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
