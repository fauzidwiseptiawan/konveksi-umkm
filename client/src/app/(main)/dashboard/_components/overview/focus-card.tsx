import { Flame } from "lucide-react";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function FocusCard() {
  return (
    <Card className="shadow-none border-primary/20 bg-primary/5">
      <CardHeader className="pb-2">
        <CardTitle className="flex items-center gap-2 text-sm font-semibold text-primary">
          <Flame className="size-4" />
          Fokus Utama Hari Ini
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm font-medium text-foreground">
          Selesaikan sablon DTF 500 Pcs Kaos Komunitas & konfirmasi sampel kain American Drill.
        </p>
      </CardContent>
    </Card>
  );
}
