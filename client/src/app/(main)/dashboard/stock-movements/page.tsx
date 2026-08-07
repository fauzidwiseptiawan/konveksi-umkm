import { Metadata } from "next";
import { StockMovementView } from "./_components/stock-movement-view";

export const metadata: Metadata = {
  title: "Mutasi & Histori Stok Bahan Baku | Konveksi Jaya",
  description: "Pencatatan pergerakan mutasi stok masuk, keluar produksi, dan afval waste bahan baku konveksi.",
};

export default function StockMovementsPage() {
  return <StockMovementView />;
}
