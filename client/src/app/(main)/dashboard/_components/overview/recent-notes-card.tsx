import { StickyNote } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function RecentNotesCard() {
  return (
    <Card className="shadow-none">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
          <StickyNote className="size-4" />
          Catatan Produksi
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2">
        <div className="rounded-lg bg-muted/60 p-2.5 text-xs">
          <span className="font-semibold text-foreground">Bahan Combed 30s Hitam:</span> sisa 3 rol di gudang A.
        </div>
        <div className="rounded-lg bg-muted/60 p-2.5 text-xs">
          <span className="font-semibold text-foreground">Mesin Sablon #2:</span> perbaikan pendaftaran warna pukul
          14.00.
        </div>
      </CardContent>
    </Card>
  );
}
