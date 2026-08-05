import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export function SupportCard() {
  return (
    <Card size="sm" className="overflow-hidden shadow-none group-data-[collapsible=icon]:hidden">
      <CardHeader className="min-w-0 px-4">
        <CardTitle className="truncate text-sm font-medium">Bantuan & Operasional</CardTitle>
        <CardDescription className="line-clamp-3 text-xs">
          Butuh bantuan penggunaan atau laporan kendala sistem ERP Konveksi? Hubungi tim admin & IT support.
        </CardDescription>
      </CardHeader>
    </Card>
  );
}
