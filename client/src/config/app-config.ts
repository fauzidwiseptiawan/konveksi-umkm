import packageJson from "../../package.json";

const currentYear = new Date().getFullYear();

export const APP_CONFIG = {
  name: "ERP Konveksi",
  version: packageJson.version,
  copyright: `© ${currentYear}, ERP Konveksi.`,
  meta: {
    title: "ERP Konveksi - Sistem Manajemen Produksi & Operasional Konveksi",
    description:
      "Sistem ERP Konveksi Terpadu untuk Manajemen Produksi, Stok Bahan Baku, Katalog Produk, CRM Pelanggan, dan Keuangan.",
  },
};
