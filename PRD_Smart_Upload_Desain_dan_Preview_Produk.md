# PRD: Smart Vector Upload & Product Mockup Preview

| | |
|---|---|
| **Versi** | 1.0 |
| **Tanggal** | 28 Juli 2026 |
| **Status** | Draft |
| **Relasi** | Sub-modul dari §5.3 "Desain & Approval" pada PRD utama (Sistem Manajemen Order & Produksi Sablon UMKM) |

---

## 1. Ringkasan & Konteks

Modul ini memperluas fitur desain & approval agar customer/staf desain bisa upload file vektor (idealnya dari Adobe Illustrator) dan langsung melihat preview realistis di atas produk nyata (kaos, jaket, tumbler, mug, dll), bukan cuma lihat file mentah.

## 2. Tujuan

- Mempercepat proses approval karena customer langsung membayangkan hasil akhir di barang, bukan cuma file desain lepas.
- Mengurangi revisi berulang akibat miskomunikasi ukuran/posisi/warna desain di produk.
- Otomatis mengekstrak info dari file vektor (jumlah warna, potensi kebutuhan underbase) yang bisa dipakai modul quotation.

## 3. User Stories

- Sebagai customer, saya ingin upload file desain saya (AI/EPS/SVG) dan langsung lihat preview-nya menempel di produk yang saya pesan, supaya saya yakin sebelum approve.
- Sebagai staf desain, saya ingin sistem otomatis memberi warning kalau desain butuh underbase putih atau resolusinya kurang, supaya saya tidak perlu cek manual satu-satu.
- Sebagai customer, saya ingin bisa geser/skalakan posisi desain di dalam area cetak, supaya hasilnya sesuai keinginan saya.
- Sebagai owner, saya ingin proses upload file berat (AI/EPS) tidak bikin aplikasi lambat/nge-hang, supaya pengalaman pakai tetap mulus.

---

## 4. Keputusan Arsitektur: Pembagian Logic Client vs Server

Ini poin krusial dari desain fitur ini — **tidak semua logic bisa/boleh murni di client**.

| Tanggung jawab | Lokasi | Alasan |
|---|---|---|
| Render file SVG bersih (kalau customer sudah export SVG) | Client | Browser render SVG secara native, tidak ada yang perlu diproses |
| Konversi AI/EPS → SVG/PNG bersih | **Server (service)** | Butuh binary seperti Ghostscript/Inkscape yang tidak tersedia di browser |
| Rasterisasi SVG → PNG resolusi tinggi | **Server (service)** | Hasil harus konsisten di semua device, dan disimpan sebagai asset tetap (dipakai ulang untuk texture 3D & thumbnail katalog) |
| Deteksi jumlah warna & potensi underbase dari vector | **Server (service)** | Hasilnya jadi metadata order yang disimpan permanen (dipakai modul quotation), butuh library parsing yang lebih matang di lingkungan Node.js |
| Validasi resolusi/DPI vs ukuran area cetak | **Server (authoritative)**, client boleh precheck cepat | Client precheck untuk UX instan, tapi validasi final tetap di server supaya tidak bisa dilewati/dimanipulasi dari sisi client |
| Overlay 2D interaktif (drag/scale/rotate di area cetak) | Client | Interaksi UI real-time, tidak butuh roundtrip server tiap gerakan |
| Render 3D decal (Three.js) | Client (WebGL) | Rendering jalan di GPU browser customer; server hanya menyediakan PNG hasil normalisasi + data geometri produk |
| Auto-center/auto-fit posisi awal desain | Client | Kalkulasi geometri sederhana, tidak butuh server |

**Alasan tambahan kenapa konversi & validasi WAJIB di server, bukan sekadar preferensi:**

1. **Keterbatasan browser** — AI/EPS bukan format yang bisa di-parse browser; satu-satunya cara adalah tool native (Ghostscript/Inkscape) yang hanya jalan di server/container.
2. **Keamanan** — memproses file asing dengan tool seperti Ghostscript punya riwayat celah keamanan (arbitrary code execution). File hasil upload customer harus diproses di worker yang di-sandbox/terisolasi, bukan di proses utama aplikasi.
3. **Konsistensi & auditability** — hasil analisis (jumlah warna, warning underbase) dipakai untuk quotation harga, jadi harus tersimpan sebagai data tetap di database, bukan dihitung ulang tiap kali di client (yang bisa beda-beda hasilnya).

**Implikasi**: proses konversi butuh waktu (bisa beberapa detik), jadi sebaiknya **tidak sinkron** — pakai pola job/antrian, bukan tunggu di satu request HTTP.

### Alur async yang direkomendasikan
1. Client upload file mentah → endpoint server menyimpan file & membuat record job berstatus `pending`, langsung mengembalikan `job_id` (tidak nunggu proses selesai).
2. Worker terpisah (queue, mis. BullMQ + Redis) mengambil job, menjalankan konversi + validasi, lalu update status jadi `selesai` dengan URL hasil (SVG/PNG) dan daftar warning.
3. Client polling status job (atau pakai SSE/WebSocket) — tampilkan "Memproses desain..." lalu otomatis ganti ke preview interaktif begitu job selesai.

---

## 5. Functional Requirements

### 5.1 Upload & Deteksi Format
- Terima `.ai`, `.eps`, `.pdf`, `.svg` (rekomendasikan SVG ke customer untuk hasil tercepat, tapi tetap dukung format lain).
- Validasi awal di client: ukuran file maksimum, ekstensi valid — untuk feedback instan sebelum upload.

### 5.2 Normalisasi (Service)
- Convert AI/EPS/PDF → SVG bersih + PNG transparan resolusi tinggi.
- Simpan kedua hasil sebagai asset permanen (bukan generate ulang tiap kali dibuka).

### 5.3 Analisis Pintar (Service)
- Ekstrak jumlah warna unik dari path vector → estimasi jumlah screen sablon.
- Bandingkan warna dominan desain vs warna kain produk → flag kebutuhan underbase putih.
- Validasi resolusi efektif vs ukuran area cetak yang diminta → warning jika berpotensi pecah saat dicetak.
- Deteksi jika ada gambar raster tersisip di dalam file vector → warning kualitas.

### 5.4 Mockup Renderer 2D (Client)
- Overlay desain (PNG hasil normalisasi) ke foto produk pada area cetak yang telah ditentukan per produk.
- Interaksi: drag untuk posisi, handle untuk scale/rotate, dibatasi tidak boleh keluar area cetak.
- Opsi blend mode agar desain menyatu dengan tekstur kain.

### 5.5 Mockup Renderer 3D (Client)
- Untuk produk silinder (tumbler, mug): render base geometry (`CylinderGeometry`) dengan PNG desain sebagai decal mengikuti kelengkungan permukaan.
- Kontrol rotasi kamera agar customer bisa lihat dari berbagai sudut.

### 5.6 Approval Interaktif
- Link publik per order untuk customer melihat preview & memberi approve/minta revisi (terhubung ke modul desain & approval di PRD utama).
- Setiap perubahan posisi/skala desain yang di-approve tersimpan sebagai snapshot final (bukan cuma file mentah).

---

## 6. Data Model Tambahan

| Entitas | Field kunci | Keterangan |
|---|---|---|
| `design_files` | order_item_id (FK), file_original_url, file_svg_url, file_png_url, status_processing | File asli & hasil normalisasi |
| `design_processing_jobs` | design_file_id (FK), status (pending/proses/selesai/gagal), warnings (JSON), selesai_pada | Tracking job async |
| `mockup_templates` | product_id (FK), tipe_render (2d/3d), print_area_coords (JSON), model_geometry (JSON, khusus 3d) | Definisi area cetak per produk |
| `design_placements` | order_item_id (FK), posisi_x, posisi_y, scale, rotasi | Snapshot posisi final yang di-approve customer |

## 7. API Endpoints (Sketsa)

- `POST /api/designs/upload` → terima file, buat job, return `job_id`.
- `GET /api/designs/jobs/:job_id` → cek status job (untuk polling).
- `GET /api/products/:id/mockup-template` → ambil koordinat area cetak & tipe render.
- `POST /api/orders/:id/design-placement` → simpan posisi final desain yang di-approve.

## 8. Tech Stack Spesifik Fitur Ini

| Layer | Rekomendasi |
|---|---|
| Konversi vektor (server) | Ghostscript atau Inkscape CLI dijalankan di worker container terisolasi |
| Job queue | BullMQ + Redis |
| Rasterisasi SVG→PNG | `resvg` atau `sharp` |
| Parsing warna dari SVG | `svgson`/parser XML untuk baca atribut `fill` tiap path |
| Overlay 2D | Fabric.js atau Konva.js |
| Render 3D | Three.js + `@react-three/fiber` + `@react-three/drei` (`<Decal>`) |
| Storage file | Cloudflare R2 / object storage lain |

## 9. Non-Functional Requirements

- **Isolasi keamanan**: proses konversi file asing berjalan di worker/container terpisah dari aplikasi utama, dengan resource limit (mencegah file berbahaya membebani/mengeksploitasi server utama).
- **Batas ukuran file** & timeout proses konversi (mis. maksimum 30 detik, gagal → status `gagal` dengan pesan jelas ke user).
- **SLA proses**: target normalisasi selesai dalam <10 detik untuk file di bawah batas ukuran normal.
- **Fallback**: jika konversi gagal, customer tetap bisa upload ulang atau kirim versi SVG manual tanpa fitur preview otomatis.

## 10. Edge Cases

- File vector kosong/corrupt → job gagal dengan pesan spesifik, bukan silent fail.
- Desain dengan gradient/efek kompleks yang tidak bisa direpresentasikan sebagai flat color untuk sablon → warning "gradient terdeteksi, sablon manual umumnya flat color".
- Print area produk berbeda per ukuran (S/M/L/XL) → `mockup_templates` perlu varian per ukuran, bukan satu koordinat untuk semua.

## 11. Fasing Implementasi

1. **Tahap 1**: Terima SVG langsung dari customer (tanpa konversi server) + overlay 2D sederhana — validasi konsep tercepat.
2. **Tahap 2**: Tambahkan service konversi AI/EPS + job queue async.
3. **Tahap 3**: Tambahkan analisis pintar (deteksi warna, warning underbase, validasi resolusi).
4. **Tahap 4**: Tambahkan render 3D untuk produk silinder.
