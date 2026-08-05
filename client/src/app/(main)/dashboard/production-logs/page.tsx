import type { Metadata } from "next";
import { ProductionLogsView } from "./_components/production-logs-view";

export const metadata: Metadata = {
  title: "Log & Tahap Produksi | ERP Konveksi Studio",
  description: "Tracking realtime 6 tahap pengerjaan sablon & log operasional pabrik konveksi.",
};

export default function ProductionLogsPage() {
  return <ProductionLogsView />;
}
