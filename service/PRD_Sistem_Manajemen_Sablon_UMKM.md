# PRD: Sistem Manajemen Order & Produksi Sablon UMKM

| | |
|---|---|
| **Versi** | 1.0 |
| **Tanggal** | 28 Juli 2026 |
| **Status** | Draft |
| **Nama kerja produk** | *(belum ditentukan — bisa diisi belakangan, mis. "SablonHub", "KonveksiOS", dll)* |

---

## 1. Latar Belakang & Problem Statement

Usaha sablon saat ini berjalan tanpa sistem terpusat. Order, pengeluaran, pemasukan, desain, pemakaian bahan baku, katalog produk, dan data customer masih tersebar (WA, catatan manual, Excel terpisah). Ini menimbulkan beberapa masalah konkret:

- **Bahan baku**: tidak ada data pasti berapa kain/tinta terpakai per order → sulit hitung HPP akurat, rawan kehabisan stok mendadak atau over-stock.
- **Customer**: approval desain bolak-balik di chat, riwayat order tidak tersimpan rapi → sulit reorder cepat, rawan miskomunikasi spek.
- **Keuangan**: invoice manual, status pembayaran tidak konsisten dicatat → piutang macet, order tanpa DP tetap dikerjakan.
- **Operasional**: tidak ada visibilitas status produksi per order (baru desain? sudah sablon? tunggu QC?).

## 2. Tujuan & Success Metrics

| Tujuan bisnis | Metrik keberhasilan |
|---|---|
| Efisiensi penggunaan bahan baku | Selisih stok aktual vs. stok sistem < 5%; waste/reject per order tercatat & menurun dari waktu ke waktu |
| Kepuasan customer | Rata-rata siklus approval desain < 2 hari; repeat order rate meningkat |
| Penghasilan optimal | Semua order tertagih (0 order lolos tanpa invoice); waktu dari order masuk → lunas memendek |
| Visibilitas operasional | Status tiap order bisa dicek real-time tanpa tanya langsung ke staf produksi |

## 3. Target Pengguna

- **Owner/Admin** — akses penuh: keuangan, laporan, master data bahan & produk.
- **Staf produksi** — update status produksi, catat pemakaian bahan, tidak bisa lihat data keuangan sensitif.
- **Staf order/CS** — input order baru, kelola quotation, komunikasi status ke customer.
- **Customer (eksternal)** — akses terbatas via link publik: lihat & approve desain, lihat status order, lihat invoice.

## 4. Ruang Lingkup & Fasing

Sistem dibangun bertahap agar cepat dipakai, bukan sekali jadi semua:

| Fase | Fokus | Estimasi durasi* |
|---|---|---|
| **Fase 1 — Fondasi** | Order management, invoice, katalog produk dasar | 4–6 minggu |
| **Fase 2 — Efisiensi bahan** | Inventory bahan baku, BOM per produk, stock movement otomatis | 4–6 minggu |
| **Fase 3 — Pengalaman customer** | Portal approval desain, CRM, notifikasi WA otomatis | 3–4 minggu |
| **Fase 4 — Optimalisasi** | Reporting & analytics, dashboard profit per order | 2–3 minggu |

*\*Estimasi kasar untuk 1 developer paruh waktu, sesuaikan dengan kapasitas riil.*

**Di luar scope v1**: integrasi akuntansi double-entry penuh, multi-cabang/multi-gudang, e-commerce storefront publik.

---

## 5. Functional Requirements

### 5.1 Modul Order Management

**User stories**
- Sebagai staf CS, saya ingin mencatat order baru dengan spek lengkap (jenis produk, ukuran, jumlah, bahan, warna, deadline), supaya tidak ada informasi yang hilang saat produksi.
- Sebagai owner, saya ingin setiap order punya nomor unik & status yang jelas, supaya bisa ditrack dari masuk sampai selesai.

**Fitur utama**
- Form order terstruktur (bukan free-text) dengan field wajib: customer, produk, qty, bahan, teknik sablon, jumlah warna, deadline.
- Auto-generate nomor order, format `SBL-YYYY-NNNN`.
- Status order: `draft → dikonfirmasi → desain → produksi → QC → siap kirim → selesai → dibatalkan`.
- Riwayat perubahan status (audit trail) per order.

### 5.2 Modul Quotation & Payment (DP)

**User stories**
- Sebagai staf CS, saya ingin sistem menghitung estimasi harga otomatis berdasarkan bahan + qty + teknik sablon, supaya penawaran konsisten dan cepat.
- Sebagai owner, saya ingin produksi tidak bisa dimulai sebelum DP tercatat masuk, supaya tidak ada order jalan tanpa jaminan pembayaran.

**Fitur utama**
- Kalkulator harga dengan tiering qty (harga per pcs turun di jumlah tertentu).
- Field DP: nominal, tanggal, metode (transfer/tunai/QRIS), bukti pembayaran (upload).
- Status pembayaran: `belum DP → DP masuk → pelunasan → lunas`.
- Validasi: status order tidak bisa pindah ke "produksi" jika DP belum tercatat (bisa di-override manual oleh owner dengan alasan).

### 5.3 Modul Desain & Approval

**User stories**
- Sebagai staf desain, saya ingin upload mockup dan kirim link approval ke customer, supaya tidak perlu kirim file bolak-balik di chat.
- Sebagai customer, saya ingin melihat mockup dan memberi approve/minta revisi langsung dari link, supaya prosesnya jelas dan tercatat.
- Sebagai staf desain, saya ingin semua versi revisi tersimpan, supaya bisa balik ke versi sebelumnya kapan saja.

**Fitur utama**
- Upload desain per order (gambar/PDF), versioning otomatis (v1, v2, v3, ...).
- Link publik unik per order untuk customer (tanpa perlu login/akun).
- Status desain: `draft → dikirim ke customer → revisi diminta → approved`.
- Kolom catatan revisi dari customer tersimpan sebagai histori.
- Notifikasi ke staf saat customer approve/minta revisi (in-app, opsional WA).

### 5.4 Modul Inventory & BOM (Bahan Baku)

Ini modul dengan dampak langsung terbesar ke efisiensi bahan.

**User stories**
- Sebagai owner, saya ingin tiap produk punya BOM (bill of material) yang menentukan berapa bahan terpakai per unit, supaya HPP dihitung otomatis, bukan estimasi kasar.
- Sebagai staf produksi, saya ingin stok bahan otomatis berkurang saat order diproses, supaya saya tahu kapan harus restock sebelum kehabisan di tengah pengerjaan.
- Sebagai owner, saya ingin mencatat reject/waste per order, supaya bisa lihat pola pemborosan bahan dari waktu ke waktu.

**Fitur utama**
- Master data bahan baku: nama, kategori (kain/tinta/screen/kimia/packaging), satuan (meter/kg/liter/pcs), stok saat ini, stok minimum (alert restock).
- BOM per produk: kombinasi bahan + qty per unit produk (mis. kaos ukuran M = 0.9m kain + 15g tinta plastisol per warna).
- Stock movement otomatis: setiap order masuk tahap produksi → sistem mengurangi stok sesuai BOM × qty order.
- Pencatatan manual stock-in (pembelian bahan baru) dan adjustment (opname stok).
- Pencatatan waste/reject per order (jumlah + alasan) secara terpisah dari pemakaian normal.
- Alert saat stok bahan di bawah ambang minimum.

### 5.5 Modul Produksi

**User stories**
- Sebagai staf produksi, saya ingin update status tiap tahap produksi (afdruk, sablon, curing, QC, packing), supaya owner/CS tahu progres tanpa harus tanya langsung.
- Sebagai owner, saya ingin tahu siapa yang mengerjakan tahap apa dan kapan, supaya ada akuntabilitas.

**Fitur utama**
- Checklist tahap produksi per order: afdruk screen → setting → sablon → curing → QC → packing.
- Timestamp + nama staf per tahap (log produksi).
- Catatan QC (lolos/reject, dengan foto opsional).
- Estimasi waktu selesai berdasarkan antrian & kapasitas harian (opsional, fase lanjut).

### 5.6 Modul Invoice & Pembayaran

**User stories**
- Sebagai owner, saya ingin invoice ter-generate otomatis dari data order (tidak ketik ulang manual), supaya cepat dan tidak ada salah hitung.
- Sebagai owner, saya ingin tahu order mana yang belum lunas kapan pun, supaya tidak ada piutang yang lolos tertagih.

**Fitur utama**
- Generate invoice PDF otomatis dari data order + pembayaran.
- Status invoice: `belum dibayar → sebagian → lunas`.
- Rekap piutang per customer dan per periode.
- Kwitansi otomatis saat pelunasan.

### 5.7 Modul Katalog Produk

**User stories**
- Sebagai staf CS, saya ingin memilih produk dari katalog saat bikin quotation, supaya tidak perlu input harga dasar manual tiap kali.

**Fitur utama**
- Master produk: nama, kategori, harga dasar per teknik sablon, foto contoh.
- Tiering harga per qty (opsional, bisa override manual per order).
- Kaitan ke BOM (§5.4) supaya HPP otomatis muncul saat produk dipilih.

### 5.8 Modul Manajemen Customer (CRM)

**User stories**
- Sebagai staf CS, saya ingin melihat riwayat order customer sebelumnya, supaya reorder lebih cepat dan personal.
- Sebagai owner, saya ingin tahu siapa customer paling loyal/paling besar nilainya, supaya bisa diprioritaskan.

**Fitur utama**
- Profil customer: kontak, alamat, riwayat order, total nilai transaksi.
- Catatan preferensi (bahan favorit, warna, kebutuhan khusus).
- Segmentasi sederhana (baru / repeat / VIP berdasarkan frekuensi & nilai order).

### 5.9 Modul Reporting & Analytics

**User stories**
- Sebagai owner, saya ingin lihat profit per order (bukan cuma omzet), supaya tahu produk/teknik mana yang benar-benar menguntungkan.
- Sebagai owner, saya ingin lihat tren pemakaian bahan, supaya pembelian bahan baku lebih terencana.

**Fitur utama**
- Dashboard: omzet, profit margin per order/periode, produk terlaris.
- Laporan pemakaian bahan per periode vs. waste/reject.
- Laporan piutang & cashflow sederhana.

---

## 6. Data Model (Ringkasan Entitas)

| Entitas | Field kunci | Relasi |
|---|---|---|
| `customers` | id, nama, kontak, alamat | 1—N ke `orders` |
| `users` | id, nama, role (owner/staf_produksi/staf_cs) | — |
| `products` | id, nama, kategori, harga_dasar | 1—N ke `product_boms` |
| `materials` | id, nama, kategori, satuan, stok_saat_ini, stok_minimum | 1—N ke `product_boms`, `stock_movements` |
| `product_boms` | product_id (FK), material_id (FK), qty_per_unit | menghubungkan `products` ↔ `materials` |
| `orders` | id, order_number, customer_id (FK), status, deadline | 1—N ke `order_items`, `invoices` |
| `order_items` | order_id (FK), product_id (FK), qty, ukuran, harga_satuan | 1—1 ke `designs` |
| `designs` | order_item_id (FK), status, versi_aktif | 1—N ke `design_revisions` |
| `design_revisions` | design_id (FK), file_url, catatan, dibuat_pada | — |
| `stock_movements` | material_id (FK), order_id (FK, nullable), tipe (in/out/waste), qty, tanggal | — |
| `production_logs` | order_id (FK), tahap, staf_id (FK), status, timestamp | — |
| `invoices` | order_id (FK), nomor_invoice, total, status | 1—N ke `payments` |
| `payments` | invoice_id (FK), nominal, metode, tanggal, bukti_url | — |

---

## 7. Tech Stack Rekomendasi

| Layer | Rekomendasi |
|---|---|
| Frontend | Next.js 15 (App Router), TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Next.js API routes atau Hono (kalau ingin backend terpisah) |
| Database | PostgreSQL + Prisma ORM |
| Auth | BetterAuth/NextAuth dengan role-based access (owner/staf_cs/staf_produksi) |
| File storage | Cloudflare R2 / UploadThing (untuk file desain & bukti pembayaran) |
| Notifikasi | WA Gateway (Fonnte/Wablas) untuk update status order & reminder pembayaran |
| Pembayaran (fase lanjut) | Midtrans/Xendit Snap untuk DP online |
| Deployment | Vercel (frontend) + Railway/VPS (Postgres) |

*Catatan: stack ini konsisten dengan pendekatan modern yang umum dipakai untuk aplikasi serupa — silakan sesuaikan kalau ada preferensi atau constraint tim yang berbeda.*

## 8. Non-Functional Requirements

- **Mobile-first**: staf produksi & owner sering akses dari HP di lantai produksi, bukan cuma desktop.
- **Toleransi koneksi lemah**: pertimbangkan pola offline-first (queue submit) untuk update status produksi di area sinyal buruk.
- **Role-based access control**: staf produksi tidak boleh lihat data keuangan/margin.
- **Audit trail**: semua perubahan status order & stok tercatat dengan waktu dan pelaku.
- **Backup data**: backup database harian otomatis.

## 9. Integrasi Pihak Ketiga (opsional, fase lanjut)

- **WhatsApp Gateway** — notifikasi otomatis ke customer (order dikonfirmasi, desain siap direview, order siap diambil).
- **Payment gateway** — pembayaran DP online tanpa upload bukti manual.
- **Marketplace API** (Tokopedia/Shopee) — sinkronisasi order kalau berjualan juga di platform tersebut.

## 10. Asumsi & Risiko

| Asumsi/Risiko | Mitigasi |
|---|---|
| Data BOM awal butuh input manual per produk (effort di awal) | Mulai dari produk paling laris dulu, tambahkan bertahap |
| Staf produksi mungkin resisten input data manual di HP | UI harus sangat sederhana — checklist, bukan form panjang |
| Estimasi harga otomatis tidak selalu cocok kasus khusus | Selalu sediakan override harga manual per order |

## 11. Roadmap Rilis Ringkas

1. **Fase 1** → order + invoice + katalog dasar (menyelesaikan pencatatan pemasukan/pengeluaran).
2. **Fase 2** → inventory bahan baku + BOM (dampak terbesar ke margin, prioritas tinggi).
3. **Fase 3** → portal approval desain + CRM (dampak ke kepuasan & retensi customer).
4. **Fase 4** → reporting & analytics (dasar keputusan bisnis berbasis data).

## 12. Glosarium Singkat

- **BOM (Bill of Material)**: daftar bahan baku dan jumlahnya yang dibutuhkan untuk membuat satu unit produk.
- **HPP**: Harga Pokok Produksi — total biaya bahan + tenaga kerja + overhead per unit.
- **DP**: Down Payment / uang muka.
- **Afdruk**: proses membuat screen sablon dari film desain.
- **Curing**: proses pengeringan/pematangan tinta sablon (oven/heat press).
