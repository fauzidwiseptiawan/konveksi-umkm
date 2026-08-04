import { Sparkles } from "lucide-react";

import { Card, CardContent } from "@/components/ui/card";

export function QuoteCard() {
  return (
    <Card className="shadow-none border-dashed bg-muted/30">
      <CardContent className="flex items-center gap-3 p-4">
        <Sparkles className="size-5 shrink-0 text-amber-500" />
        <p className="text-xs text-muted-foreground italic">
          &quot;Kualitas jahitan dan kerapihan sablon adalah reputasi terbaik konveksi kita.&quot;
        </p>
      </CardContent>
    </Card>
  );
}
