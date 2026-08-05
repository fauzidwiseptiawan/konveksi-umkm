import type { BoardState, Column, ColumnId } from "./types";

export const KANBAN_COLUMNS: Column[] = [
  { id: "PENDING", title: "Pesanan Masuk", description: "Menunggu konfirmasi" },
  { id: "CONFIRMED", title: "Disetujui", description: "DP / Order dikonfirmasi" },
  { id: "DESIGN", title: "Desain & SPK", description: "Proses mockup & sampel" },
  {
    id: "IN_PRODUCTION",
    title: "Proses Produksi",
    description: "Potong, sablon, jahit",
  },
  { id: "QC", title: "Quality Control", description: "Inspeksi & packing" },
  { id: "READY", title: "Siap Kirim", description: "Siap diambil / dikirim" },
  { id: "DELIVERED", title: "Selesai", description: "Telah diterima pelanggan" },
  { id: "CANCELLED", title: "Dibatalkan", description: "Order dibatalkan" },
];

export const KANBAN_COLUMN_IDS: ColumnId[] = KANBAN_COLUMNS.map(
  (column) => column.id,
);

export const EMPTY_BOARD_STATE: BoardState = {
  PENDING: [],
  CONFIRMED: [],
  DESIGN: [],
  IN_PRODUCTION: [],
  QC: [],
  READY: [],
  DELIVERED: [],
  CANCELLED: [],
};
