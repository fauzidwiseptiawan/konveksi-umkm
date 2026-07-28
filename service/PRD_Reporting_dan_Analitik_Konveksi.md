# PRD: Reporting & Analitik — Konveksi Sablon

| | |
|---|---|
| **Versi** | 1.0 |
| **Tanggal** | 28 Juli 2026 |
| **Status** | Draft |
| **Relasi** | Memperluas §5.9 "Reporting & Analytics" pada PRD utama (Sistem Manajemen Order & Produksi Sablon UMKM) |
| **Basis riset** | Dibenchmark dari standar ERP garment, MRP (Katana), platform sablon-on-demand (Printful/Printify), dan praktik dashboard keuangan SME |

---

## 1. Ringkasan & Konteks

Modul ini menjawab kebutuhan visibilitas menyeluruh atas bisnis konveksi sablon — bukan sekadar "lihat omzet", tapi empat pilar yang secara konsisten muncul di sistem-sistem profesional: **produksi & kualitas**, **material & stok**, **penjualan & customer**, dan **keuangan**.

## 2. Prinsip Desain (dari benchmark industri)

- **Pisahkan omzet dari profit.** Platform sablon-on-demand secara eksplisit memisahkan angka penjualan dari angka profit di dashboard mereka — owner sablon UMKM sering hanya melihat omzet dan merasa "laku banyak" padahal margin tergerus biaya bahan/waste.
- **Dashboard berjenjang per peran, bukan satu tampilan untuk semua.** Standar dashboard manufaktur membedakan tampilan operator (real-time, per-shift) dari tampilan manajemen (tren teragregasi, mingguan/bulanan). Satu dashboard untuk semua orang biasanya membebani tanpa benar-benar melayani siapa pun.
- **Mulai dari 5 KPI inti, jangan langsung 20+.** Praktik terbaik menyarankan memulai dengan KPI inti minimal (satu per kategori: kualitas, kecepatan, biaya, pengiriman) sebelum menambah lebih banyak — supaya data benar-benar ditindaklanjuti, bukan sekadar dipajang.
- **Rencana vs aktual, bukan cuma angka mentah.** Pola "planned vs actual" pada pemakaian bahan (seperti pendekatan Katana MRP yang membandingkan kuantitas bahan direncanakan vs yang benar-benar terpakai) memberi sinyal efisiensi yang jauh lebih tajam dibanding angka stok statis.
- **Piutang yang menua adalah sinyal dini masalah, bukan cuma soal kas.** Standar dashboard keuangan SME menekankan aging piutang (0–30, 31–60, 60+ hari) sebagai indikator lebih awal dibanding sekadar melihat saldo kas.

## 3. Struktur Dashboard per Peran

| Peran | Fokus tampilan | Frekuensi update |
|---|---|---|
| **Owner/manajemen** | Ringkasan 4 pilar, tren periode, profit (bukan cuma omzet), alert kritis | Harian/mingguan, dengan drill-down |
| **Staf produksi** | Status order berjalan, checklist tahap produksi, alert stok bahan | Real-time |
| **Staf CS/keuangan** | Piutang jatuh tempo, status pembayaran, riwayat customer | Harian |

---

## 4. Functional Requirements per Pilar

### 4.1 Produksi & Kualitas

| Metrik | Definisi singkat |
|---|---|
| First Pass Yield (FPY) | % produk lolos QC tanpa perlu rework |
| Reject rate | % produk gagal/cacat per order atau per periode |
| On-time completion rate | % order selesai sesuai deadline yang dijanjikan ke customer |
| Cycle time rata-rata | Waktu rata-rata dari order masuk produksi sampai selesai, per jenis produk |
| Alasan keterlambatan | Kategori penyebab (bahan telat datang, mesin rusak, revisi desain, dll) — untuk drill-down |

**User story**: Sebagai owner, saya ingin tahu berapa persen order yang lolos QC di percobaan pertama dan alasan paling sering order telat, supaya saya tahu titik masalah operasional yang sebenarnya.

### 4.2 Material & Stok

| Metrik | Definisi singkat |
|---|---|
| Material yield (planned vs actual) | Perbandingan bahan yang seharusnya terpakai (dari BOM) vs yang benar-benar terpakai per order |
| Waste rate | % bahan terbuang/reject dari total pemakaian, per jenis bahan dan tren waktu |
| Stok kritis | Daftar bahan di bawah ambang minimum, dengan estimasi hari sampai habis berdasarkan laju pemakaian |
| Inventory turnover | Seberapa cepat tiap jenis bahan berputar (dibeli → terpakai) dalam suatu periode |

**User story**: Sebagai owner, saya ingin melihat selisih antara bahan yang seharusnya terpakai vs yang benar-benar terpakai per order, supaya saya tahu order/staf/produk mana yang paling boros bahan.

### 4.3 Penjualan & Customer

| Metrik | Definisi singkat |
|---|---|
| Tren penjualan | Omzet & jumlah order per hari/minggu/bulan, dengan filter rentang waktu |
| Produk terlaris | Ranking produk/kategori berdasarkan volume dan nilai, per periode |
| Omzet vs profit | Angka penjualan kotor dipisahkan dari profit bersih setelah HPP |
| Repeat customer rate | % customer yang order lebih dari sekali dalam periode tertentu |
| Nilai transaksi per customer | Total nilai order per customer, untuk identifikasi customer bernilai tinggi |

**User story**: Sebagai owner, saya ingin filter data penjualan berdasarkan produk, periode, atau customer, supaya saya bisa lihat pola dari berbagai sudut, bukan cuma angka total.

### 4.4 Keuangan

| Metrik | Definisi singkat |
|---|---|
| Cash flow | Kas masuk vs keluar per periode |
| Piutang (AR) aging | Total piutang dikelompokkan berdasarkan usia (0–30, 31–60, 60+ hari) |
| Gross & net margin | Margin per order, per produk, dan per periode |
| Days Sales Outstanding (DSO) sederhana | Rata-rata lama waktu penagihan piutang jadi kas |

**User story**: Sebagai owner, saya ingin tahu piutang mana yang sudah lewat 60 hari, supaya saya bisa prioritaskan penagihan sebelum jadi kredit macet.

---

## 5. Fitur Lintas Pilar

- **Drill-down**: dari angka ringkas (mis. "reject rate bulan ini 4%") bisa diklik untuk lihat detail per order yang menyebabkannya.
- **Alert otomatis**: stok bahan kritis, piutang jatuh tempo, reject rate naik di atas ambang tertentu — dikirim ke owner (in-app dan/atau WA).
- **Indikator kesegaran data**: tiap dashboard menampilkan kapan data terakhir diperbarui, supaya tidak disalahartikan sebagai real-time kalau sebenarnya batch harian.
- **Filter konsisten** di semua laporan: rentang waktu, produk, customer, dan (kalau relevan) staf/lini produksi.

## 6. Data Model Tambahan

| Entitas | Field kunci | Keterangan |
|---|---|---|
| `production_metrics_daily` | tanggal, order_id, fpy, reject_qty, cycle_time_menit | Agregat harian per order/produk untuk laporan produksi |
| `material_usage_log` | order_id (FK), material_id (FK), qty_planned, qty_actual, tanggal | Basis perhitungan material yield & waste rate |
| `sales_snapshot_daily` | tanggal, omzet, hpp_total, profit, jumlah_order | Snapshot harian untuk tren penjualan tanpa perlu query berat tiap saat |
| `ar_aging_snapshot` | customer_id (FK), invoice_id (FK), usia_hari, nominal_outstanding | Basis laporan piutang jatuh tempo |
| `alert_rules` | tipe (stok/piutang/reject), ambang_batas, target_notifikasi | Konfigurasi alert otomatis |

## 7. Tech Stack untuk Modul Ini

| Kebutuhan | Rekomendasi |
|---|---|
| Charting/visualisasi | Recharts (native React, ringan) atau Chart.js |
| Agregasi data terjadwal | Cron job / scheduled worker (bisa pakai BullMQ repeatable job) untuk generate snapshot harian, bukan hitung on-the-fly setiap load dashboard |
| Alerting | Terhubung ke WA Gateway (konsisten dengan modul notifikasi di PRD utama) |
| Export laporan | PDF/CSV export per laporan, untuk kebutuhan diskusi dengan pihak eksternal (bank, investor, dll) |

## 8. Non-Functional Requirements

- Dashboard owner harus tetap responsif meski data historis sudah menumpuk (pakai snapshot/agregat, bukan query mentah tiap saat).
- Akses laporan keuangan dibatasi role owner saja (lihat RBAC di PRD utama §8).
- Mobile-friendly untuk dashboard ringkasan, karena owner sering cek dari HP.

## 9. Fasing Implementasi

1. **Tahap 1 — 5 KPI inti**: on-time completion rate, reject rate, stok kritis, omzet vs profit, piutang jatuh tempo. Cukup untuk mulai ambil keputusan tanpa overload data.
2. **Tahap 2 — Material yield & waste tracking**: dampak langsung ke margin, prioritas tinggi setelah fondasi.
3. **Tahap 3 — Analitik customer**: repeat rate, nilai transaksi per customer, produk terlaris dengan filter lengkap.
4. **Tahap 4 — Alerting otomatis & forecasting**: alert real-time, dan (opsional) forecasting kebutuhan bahan berbasis tren historis.

## 10. Referensi Benchmark

Desain modul ini merujuk pola dari: standar dashboard KPI ERP garment (drill-down, alert otomatis, akses mobile), pendekatan material yield planned-vs-actual pada Katana MRP, struktur dashboard penjualan Printify Insights/Printful Statistics (pemisahan omzet-profit, filter periode/produk/negara), serta praktik dashboard keuangan SME (AR aging, cash flow, prinsip mulai dari sedikit KPI inti).
