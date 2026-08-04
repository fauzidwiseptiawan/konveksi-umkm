import { TrendingUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function WeeklySummaryCard() {
  return (
    <Card className="shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <TrendingUp className="size-4" />
          Ringkasan Mingguan
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Pesanan Selesai</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">28 Order</span>
        </div>
        <div className="flex items-center justify-between text-xs">
          <span className="text-muted-foreground">Tepat Waktu</span>
          <span className="font-semibold text-foreground">96.4%</span>
        </div>
      </CardContent>
    </Card>
  );
}
