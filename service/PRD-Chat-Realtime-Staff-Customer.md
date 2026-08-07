# PRD — Modul Chat Real-time: Staf CS ↔ Pelanggan

### Addendum dari:
- PRD Generator CRUD + RBAC + Autentikasi (v1.1)
- PRD Auth & RBAC: Segregasi Akun Staf vs Pelanggan (v1.0)

**Versi:** 1.1 (Revisi — chat bebas + fitur Forward & Convert ke Order)
**Tanggal:** 6 Agustus 2026
**Status:** Draft hasil diskusi — siap direview
**Konteks:** Chat langsung antara pelanggan (`customers`) dan staf CS (`users`) di dashboard konveksi

**Perubahan dari v1.0:**
- Alur pasca auto-assign diubah jadi chat bebas (mirip chat pada umumnya), tidak dibatasi harus soal order.
- Ditambahkan fitur **Forward** — staf bisa teruskan pesan/konteks percakapan ke staf lain sebagai catatan internal.
- Ditambahkan fitur **Jadikan Order** — staf bisa convert percakapan jadi order resmi di sistem tanpa keluar dari chat.

---

## 1. Ringkasan

Fitur chat real-time antara pelanggan yang login dan staf CS yang menanganinya. Percakapan bersifat **general per pelanggan** — satu thread berkelanjutan, tidak reset tiap ganti order. Staf yang menangani ditentukan lewat **auto-assign** di awal percakapan. Setelah tersambung, pelanggan dan staf **chat bebas seperti chat pada umumnya** — tidak harus langsung soal order. Di tengah percakapan, staf punya dua aksi tambahan: **forward** pesan/konteks ke staf lain, atau **jadikan order** langsung dari isi obrolan.

## 2. Tujuan

- Pelanggan bisa tanya soal order/produk langsung dari dashboard tanpa pindah channel.
- Chat masuk terdistribusi otomatis dan merata ke staf CS yang available.
- Percakapan terasa natural seperti chat pada umumnya — tidak dipaksa masuk struktur formulir order sejak awal.
- Staf bisa minta bantuan staf lain (forward) tanpa harus melepas kepemilikan percakapan dengan pelanggan.
- Staf bisa langsung mengubah kesepakatan verbal di chat jadi order resmi, tanpa pindah layar.
- Histori percakapan, forward, dan asal-usul order tersimpan penuh untuk audit.

## 3. Aktor

| Aktor | Tabel | Permission Baru |
|---|---|---|
| Pelanggan | `customers` | — (akses dibatasi ke conversation miliknya sendiri) |
| Staf CS | `users` | `chat.handle`, `chat.forward` |
| Staf tujuan forward | `users` | `chat.handle` (staf lain yang menerima forward, bisa berbeda role) |
| Supervisor/Admin | `users` | `chat.handle`, `chat.view_all`, `chat.reassign`, `chat.close` |

## 4. Model Data

### 4.1 `conversations`

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid/int PK | |
| customer_id | FK → customers.id | |
| assigned_staff_id | FK → users.id, nullable | Null selama status `queued` |
| status | enum: `queued`, `assigned`, `closed` | |
| last_message_at | timestamp | |
| created_at / updated_at | timestamp | |

Constraint tetap sama seperti v1.0: hanya boleh ada **satu** conversation ≠ `closed` per `customer_id`.

### 4.2 `messages`

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid/int PK | |
| conversation_id | FK → conversations.id | |
| sender_type | enum: `staff`, `customer`, `system` | `system` untuk pesan otomatis, mis. notifikasi order dibuat |
| sender_id | int, nullable | Polymorphic — merujuk `users.id` atau `customers.id`; null kalau `system` |
| content | text | |
| order_id | FK → orders.id, nullable | Referensi order (manual maupun hasil convert) |
| attachment_url | string, nullable | Fase 2 |
| read_at | timestamp, nullable | |
| created_at | timestamp | |

### 4.3 `conversation_forwards` (BARU)

Mencatat forward pesan/konteks ke staf lain sebagai catatan internal — **tidak terlihat oleh pelanggan**.

| Kolom | Tipe | Catatan |
|---|---|---|
| id | uuid/int PK | |
| conversation_id | FK → conversations.id | |
| message_id | FK → messages.id, nullable | Pesan spesifik yang di-forward; null = forward seluruh konteks percakapan |
| forwarded_by | FK → users.id | Staf yang forward |
| forwarded_to | FK → users.id | Staf tujuan |
| note | text, nullable | Catatan tambahan dari staf yang forward, mis. "tolong cek stok bahan ini" |
| status | enum: `pending`, `acknowledged`, `resolved` | |
| created_at / updated_at | timestamp | |

### 4.4 Perubahan pada tabel `orders`

| Kolom Baru | Tipe | Catatan |
|---|---|---|
| created_from_conversation_id | FK → conversations.id, nullable | Diisi kalau order dibuat lewat aksi "Jadikan Order" |
| created_from_message_id | FK → messages.id, nullable | Pesan spesifik yang jadi acuan (opsional) |

## 5. Alur Chat & Auto-Assign (Revisi)

| Langkah | Aksi |
|---|---|
| 1 | Pelanggan kirim pesan pertama (belum ada conversation aktif, atau yang lama sudah `closed`) |
| 2 | Sistem cek conversation aktif → kalau tidak ada, **auto-assign** ke staf CS online dengan beban paling ringan (mekanisme tidak berubah dari v1.0, lihat §6) |
| 3 | Staf & pelanggan join room WebSocket yang sama, lalu **chat bebas** — general conversation, tidak dipaksa format order sejak awal |
| 4 | Kapan pun di tengah chat, staf bisa: |
| 4a | **Forward** — teruskan pesan/konteks ke staf lain sebagai catatan internal (§9), percakapan dengan pelanggan tetap dipegang staf yang sama |
| 4b | **Jadikan Order** — convert isi obrolan jadi order resmi tanpa pindah layar (§10) |
| 5 | Chat lanjut seperti biasa — hasil forward atau order yang dibuat tetap muncul sebagai bagian dari riwayat percakapan |
| 6 | Staf menutup percakapan (`status: closed`) setelah selesai — semua riwayat, forward, dan order yang tercipta tetap tersimpan untuk audit |

## 6. Auto-Assign — Detail Algoritma (tidak berubah dari v1.0)

**Definisi "available":**
```
user.chat_status = 'online'
AND user has permission 'chat.handle'
AND count(conversations WHERE assigned_staff_id = user.id AND status = 'assigned') < max_concurrent_chats
```

**Pemilihan staf:** least-busy round robin di antara staf yang available.

**Kalau tidak ada staf online:** conversation `queued`, broadcast ke semua staf `chat.handle`, staf pertama yang online otomatis kebagian atau klaim manual.

## 7. Real-time Transport

- NestJS Gateway, namespace `/chat`, autentikasi handshake via JWT + klaim `aud` (`staff`/`customer`) — sama seperti v1.0.
- Room per conversation: `conversation:{id}`.
- Room tambahan untuk forward: `forward:{staffId}` — staf tujuan forward menerima notifikasi lewat room pribadinya sendiri, tidak perlu join room conversation sampai dia acknowledge.

### 7.1 Event WebSocket

| Arah | Event | Payload | Catatan |
|---|---|---|---|
| Client → Server | `message:send` | `{ conversationId, content, orderId? }` | |
| Client → Server | `typing:start` / `typing:stop` | `{ conversationId }` | |
| Client → Server | `forward:create` | `{ conversationId, messageId?, toStaffId, note? }` | Aksi 4a |
| Client → Server | `order:createFromChat` | `{ conversationId, messageId?, orderPayload }` | Aksi 4b |
| Server → Client | `message:new` | `{ message }` | Broadcast ke room conversation |
| Server → Client | `conversation:assigned` | `{ conversationId, staffName }` | Ke pelanggan |
| Server → Client | `forward:received` | `{ forwardId, conversationId, fromStaffName, note }` | Ke staf tujuan, lewat `forward:{staffId}` |
| Server → Client | `order:created` | `{ orderId, conversationId }` | Broadcast ke room conversation, muncul sebagai kartu order |

## 8. Referensi Order dalam Pesan (manual, tidak berubah dari v1.0)

Staf/pelanggan tetap bisa melampirkan `orderId` ke pesan secara manual, dengan validasi ownership yang sama seperti v1.0 (pelanggan hanya boleh reference order miliknya; staf butuh permission `order.view`).

## 9. Forward Pesan/Konteks ke Staf Lain (BARU)

**Tujuan:** staf yang pegang percakapan bisa minta bantuan/opini staf lain (mis. cek stok ke Admin Gudang, cek desain ke Tim Desain) tanpa melepas percakapan dengan pelanggan.

**Alur:**
1. Staf pilih satu pesan (atau tanpa pilih = forward seluruh konteks conversation), pilih staf tujuan, opsional tambah catatan.
2. Sistem buat baris `conversation_forwards` status `pending`, kirim event `forward:received` ke staf tujuan.
3. Staf tujuan dapat **akses baca terbatas** — cuma pesan yang di-forward + catatan, bukan seluruh riwayat percakapan — sampai dia acknowledge.
4. Staf tujuan bisa: (a) balas lewat catatan internal (tidak terlihat pelanggan), (b) **ambil alih** percakapan (memicu reassign, §11), atau (c) tandai `resolved` tanpa ambil alih — cukup kasih info balik ke staf asal.

**Penting:** konten forward **tidak pernah** muncul di sisi pelanggan. ini murni komunikasi internal antar staf.

## 10. Convert Percakapan Jadi Order — "Jadikan Order" (BARU)

**Tujuan:** begitu pelanggan sepakat mau pesan di tengah obrolan, staf tidak perlu pindah ke modul order terpisah dan input ulang konteks dari nol.

**Alur:**
1. Staf klik "Jadikan Order" pada chat (opsional: pilih pesan acuan).
2. Sistem buka form create-order dengan `customer_id` sudah terisi otomatis dari `conversation.customer_id`.
3. Staf lengkapi detail order (produk, jumlah, dll — mengikuti skema order yang sudah ada) dan submit.
4. Order tersimpan dengan `created_from_conversation_id` dan `created_from_message_id` (kalau ada) terisi.
5. Sistem kirim pesan `system` otomatis ke conversation berisi kartu order (`order_id` terisi) — "Order #123 dibuat dari percakapan ini" — dan broadcast `order:created`.

**Validasi:** staf yang melakukan ini butuh permission `order.create` (dari RBAC generik, bukan permission baru khusus chat) selain `chat.handle`.

## 11. REST API

**Pelanggan**

| Method | Endpoint | Catatan |
|---|---|---|
| GET | `/me/conversation` | Ambil (atau buat) conversation milik pelanggan yang login |
| GET | `/me/conversation/messages` | Riwayat pesan, paginated |

**Staf**

| Method | Endpoint | Auth |
|---|---|---|
| GET | `/conversations` | `chat.handle` (assigned ke diri sendiri) / `chat.view_all` (semua) |
| GET | `/conversations/:id/messages` | Riwayat pesan, paginated |
| PATCH | `/conversations/:id/close` | `chat.close` |
| PATCH | `/conversations/:id/reassign` | `chat.reassign` |
| POST | `/conversations/:id/forwards` | `chat.forward` — buat forward baru |
| PATCH | `/forwards/:id/acknowledge` | Staf tujuan forward |
| PATCH | `/forwards/:id/resolve` | Staf tujuan forward |
| POST | `/conversations/:id/orders` | `order.create` — convert jadi order (alternatif REST kalau tidak lewat WS `order:createFromChat`) |

## 12. RBAC Baru

| Permission | Deskripsi |
|---|---|
| `chat.handle` | Bisa menerima chat auto-assign & membalas |
| `chat.view_all` | Lihat semua conversation, bukan cuma yang di-assign ke diri sendiri |
| `chat.reassign` | Pindahkan conversation ke staf lain |
| `chat.close` | Menutup conversation |
| `chat.forward` | Forward pesan/konteks ke staf lain |

`order.create` tetap dipakai dari RBAC generik untuk aksi "Jadikan Order" — tidak perlu permission baru khusus.

## 13. Keamanan

- Semua ketentuan keamanan v1.0 tetap berlaku (validasi `aud` claim, room scoping, rate limit).
- Staf tujuan forward **hanya** bisa baca pesan yang secara eksplisit di-forward ke dirinya, sampai dia acknowledge/ambil alih — tidak otomatis dapat akses penuh ke riwayat percakapan pelanggan.
- Endpoint `POST /conversations/:id/orders` divalidasi dua lapis: staf harus `assigned_staff_id` conversation tersebut (atau `chat.view_all`) **dan** punya `order.create` — cegah staf yang cuma numpang forward ikut bisa create order sembarangan.
- `system`-generated messages (notifikasi order dibuat) tidak boleh bisa dipalsukan dari sisi client — hanya backend yang boleh set `sender_type: system`.

## 14. Notifikasi Fallback (tidak berubah dari v1.0)

Balasan staf yang tidak dibaca pelanggan dalam durasi tertentu tetap dinotifikasi lewat email/WhatsApp.

## 15. Kriteria Penerimaan

**Dari v1.0 (tetap berlaku)**
- [ ] Auto-assign jalan otomatis tanpa intervensi manual saat pesan pertama masuk
- [ ] Tidak pernah ada dua conversation non-closed untuk satu pelanggan
- [ ] Token staf/pelanggan tidak bisa dipertukarkan di WebSocket

**Baru — Forward**
- [ ] Pelanggan tidak pernah melihat konten forward atau catatan internal dalam bentuk apa pun
- [ ] Staf tujuan forward hanya bisa akses pesan yang di-forward, bukan seluruh riwayat, sebelum acknowledge
- [ ] Forward yang di-resolve tanpa ambil alih tidak mengubah `assigned_staff_id` conversation

**Baru — Jadikan Order**
- [ ] Order yang dibuat dari chat selalu punya `created_from_conversation_id` terisi
- [ ] Staf tanpa permission `order.create` tidak bisa memicu aksi "Jadikan Order" meski punya `chat.handle`
- [ ] Kartu order otomatis muncul di chat setelah order berhasil dibuat, tanpa staf perlu refresh manual

## 16. Pertanyaan Terbuka

- Apakah staf tujuan forward perlu dibatasi permission tertentu (mis. cuma role tertentu bisa jadi tujuan forward), atau bebas ke staf mana saja yang online?
- Kalau forward tidak direspons dalam durasi tertentu, perlu eskalasi otomatis (mis. ke supervisor) atau cukup mengendap sebagai `pending`?
- Form "Jadikan Order" — perlu wizard multi-step, atau cukup satu form ringkas di dalam panel chat?

## 17. Di Luar Cakupan v1.1 (Fase Berikutnya)

- Attachment/upload file dalam chat.
- Chat rating/CSAT setelah conversation ditutup.
- Chatbot/auto-reply untuk FAQ sebelum masuk antrian staf.

---

*Dokumen ini revisi dari PRD Chat Real-time v1.0, melengkapi PRD auth generik (v1.1) dan PRD segregasi akun staf/pelanggan (v1.0). Bagian yang belum final ada di §16.*
