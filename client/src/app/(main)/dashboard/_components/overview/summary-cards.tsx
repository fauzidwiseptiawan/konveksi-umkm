import { ArrowRight, Boxes, ShoppingBag, TrendingUp } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const summaryCards = [
  { title: "Pesanan Hari Ini", value: "12 Pesanan", description: "4 siap diproses", icon: ShoppingBag },
  { title: "Progres Produksi", value: "85%", description: "Tahap potong & sablon", icon: TrendingUp },
  { title: "Stok Bahan Baku", value: "Cukup", description: "94% bahan kain siap", icon: Boxes },
] as const;

export function SummaryCards() {
  return (
    <div className="grid gap-4 md:grid-cols-3">
      {summaryCards.map((item) => (
        <Card key={item.title} className="shadow-none">
          <CardHeader className="pb-2">
            <CardTitle>
              <div className="flex items-center gap-2 text-muted-foreground text-sm font-medium">
                <div className="grid size-7 place-items-center rounded-lg border bg-muted">
                  <item.icon className="size-4" />
                </div>
                {item.title}
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col gap-2">
              <div className="font-semibold text-2xl leading-none tracking-tight">{item.value}</div>
              <div className="flex items-center justify-between">
                <p className="text-muted-foreground text-xs leading-none">{item.description}</p>
                <ArrowRight className="size-4 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
