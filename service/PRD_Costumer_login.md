# PRD — Modul Autentikasi & RBAC: Segregasi Akun Staf dan Pelanggan

### Addendum dari PRD Generator CRUD + RBAC + Autentikasi (v1.1)

**Versi:** 1.0
**Tanggal:** 5 Agustus 2026
**Status:** Draft hasil diskusi — siap direview
**Konteks:** Dashboard konveksi dengan dua tabel akun terpisah: `users` (staf & super admin) dan `customers` (pelanggan)

---

## 1. Latar Belakang & Masalah yang Diperbaiki

Pada PRD auth generik (v1.1) sebelumnya, alur register (§7.1) tidak menyebutkan penetapan role secara eksplisit — hanya "user dibuat dengan status `unverified` → kirim email verifikasi". Di implementasi, celah spesifikasi ini terisi dengan keputusan yang keliru: setiap akun baru otomatis di-assign role "staff konveksi" begitu email diverifikasi. Ini bermasalah karena mencampur _authentication_ (siapa usernya) dengan _authorization_ (boleh apa) — dua hal yang menurut PRD generik sendiri (§6) seharusnya dipisah tegas — dan memberi privilege internal tanpa persetujuan admin.

Dokumen ini merevisi alur tersebut dengan memisahkan dua tipe akun secara tegas, dari tabel data sampai ke alur autentikasi dan token:

| Tipe Akun          | Tabel       | Sumber Pembuatan Akun           | Model Privilege                                |
| ------------------ | ----------- | ------------------------------- | ---------------------------------------------- |
| Staf & Super Admin | `users`     | Dibuat oleh Admin (invite-only) | RBAC granular (role & permission dinamis)      |
| Pelanggan          | `customers` | Self-register publik            | Tetap (fixed) — hanya akses data milik sendiri |

## 2. Tujuan

- Mencegah privilege internal (role staf/admin) didapat otomatis lewat self-register publik.
- Menyediakan pengalaman self-service penuh untuk pelanggan (lihat status order, riwayat, profil) tanpa membebani admin dengan approval tiap pelanggan baru.
- Memisahkan domain otentikasi staf dan pelanggan secara jelas di level data, endpoint, dan token — supaya token satu tipe akun tidak bisa dipakai untuk mengakses endpoint tipe akun lain.

## 3. Aktor

| Aktor                  | Tabel       | Deskripsi                                                                                                   |
| ---------------------- | ----------- | ----------------------------------------------------------------------------------------------------------- |
| Super Admin            | `users`     | Akses penuh ke semua modul, termasuk kelola role/permission & undang staf baru                              |
| Staf (role bervariasi) | `users`     | Role ditentukan admin, contoh: Admin Gudang, Admin Finance, Manajer Produksi, Operator Produksi, Tim Desain |
| Pelanggan              | `customers` | Login, lihat dashboard & status order miliknya sendiri, tidak punya akses ke modul internal                 |

> Nama-nama role staf di atas contoh untuk konteks bisnis konveksi — sesuaikan dengan role riil di sistem kalian. Prinsip "role internal butuh admin gate" berlaku terlepas dari nama rolenya.

## 4. Model Data

### 4.1 Tabel `users` (staf & super admin)

| Kolom                   | Tipe                                              | Catatan                         |
| ----------------------- | ------------------------------------------------- | ------------------------------- |
| id                      | uuid/int PK                                       |                                 |
| name                    | string                                            |                                 |
| email                   | string, unique                                    |                                 |
| password_hash           | string                                            | argon2                          |
| email_verified_at       | timestamp, nullable                               |                                 |
| status                  | enum: `pending_activation`, `active`, `suspended` | Baru — lihat §5                 |
| is_active               | boolean                                           |                                 |
| created_by              | FK → users.id, nullable                           | Admin yang meng-invite akun ini |
| created_at / updated_at | timestamp                                         |                                 |

RBAC tetap memakai struktur many-to-many `users` ↔ `user_roles` ↔ `roles` ↔ `role_permissions` ↔ `permissions`, mengikuti PRD generik §7.2 & §8 — tidak diulang detailnya di sini.

### 4.2 Tabel `customers` (terpisah dari `users`)

| Kolom                   | Tipe                | Catatan                                     |
| ----------------------- | ------------------- | ------------------------------------------- |
| id                      | uuid/int PK         |                                             |
| name                    | string              |                                             |
| email                   | string, unique      |                                             |
| phone                   | string, nullable    | Untuk notifikasi WhatsApp jika dipakai      |
| password_hash           | string              | argon2                                      |
| email_verified_at       | timestamp, nullable |                                             |
| is_active               | boolean             | Default `true` — tidak butuh approval admin |
| created_at / updated_at | timestamp           |                                             |

**Kenapa tabel terpisah, bukan satu tabel `users` dengan kolom `type`:** pemisahan sejak awal mencegah kebocoran privilege secara struktural. Query staf (`SELECT * FROM users WHERE role = 'admin'`) tidak akan pernah tidak sengaja mengembalikan baris pelanggan, dan sebaliknya. Konsekuensinya, field yang mirip (email, password_hash) terduplikasi strukturnya di dua tabel — trade-off yang wajar untuk pemisahan domain otentikasi seketat ini.

### 4.3 Relasi ke Order

| Kolom              | Tipe              | Catatan                                                 |
| ------------------ | ----------------- | ------------------------------------------------------- |
| orders.customer_id | FK → customers.id | Wajib diisi, dipakai untuk filter kepemilikan data (§7) |

## 5. Alur Autentikasi Staf (Invite-Only)

| Langkah | Aksi                                                                                                                                                     |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1       | Admin buka dashboard → form "Undang staf baru" → isi email, nama, pilih role                                                                             |
| 2       | Sistem buat baris `users` dengan `status: pending_activation`, `email_verified_at: null` → kirim email berisi link "Set password" (token, expire 24 jam) |
| 3       | Staf klik link → set password → `email_verified_at` terisi, `status: active`                                                                             |
| 4       | Staf login normal → JWT berisi role & permission efektif                                                                                                 |

**Tidak ada endpoint register publik untuk staf.** `POST /auth/staff/invite` hanya bisa dipanggil oleh admin yang sudah login dan punya permission `user.manage` — bukan endpoint publik tanpa autentikasi.

## 6. Alur Autentikasi Pelanggan (Self-Register)

| Langkah | Aksi                                                                                                                        |
| ------- | --------------------------------------------------------------------------------------------------------------------------- |
| 1       | Pelanggan isi form register publik: nama, email, password, (opsional) nomor HP                                              |
| 2       | Sistem buat baris `customers`, `email_verified_at: null`, `is_active: true` → kirim email verifikasi (token, expire 24 jam) |
| 3       | Pelanggan klik link verifikasi → `email_verified_at` terisi                                                                 |
| 4       | Pelanggan langsung bisa login — tidak perlu approval admin                                                                  |
| 5       | Dashboard pelanggan menampilkan order yang `customer_id`-nya cocok dengan akun yang login                                   |

**Kenapa pelanggan tidak butuh status pending seperti staf:** role pelanggan itu tetap (fixed) dan cakupannya sudah dibatasi sejak desain — cuma bisa lihat data miliknya sendiri. Beda dengan role staf yang granular dan bisa punya akses lintas-data. Auto-aktif untuk pelanggan bukan celah keamanan karena tidak ada privilege tambahan yang bocor.

## 7. Model Otorisasi

| Tipe Akun | Model                             | Cara Enforce                                                  |
| --------- | --------------------------------- | ------------------------------------------------------------- |
| Staf      | RBAC granular (`resource.action`) | `PermissionsGuard` cek permission dari token/DB               |
| Pelanggan | Ownership-based (bukan RBAC)      | Service filter otomatis `WHERE customer_id = req.customer.id` |

Endpoint staf (hasil generator CRUD, contoh `GET /orders`) menampilkan **semua** order sesuai permission role (mis. `order.view`). Endpoint pelanggan memakai namespace terpisah, contoh `GET /me/orders`, yang otomatis difilter oleh `customer_id` dari token — pelanggan tidak pernah memanggil endpoint generik `/orders` milik staf.

### 7.1 Pemisahan Token (kritikal)

JWT staf dan pelanggan harus **tidak bisa dipertukarkan**:

- Tambahkan klaim `aud` (audience) di JWT: `"staff"` untuk token dari `users`, `"customer"` untuk token dari `customers`.
- Guard di endpoint staf menolak token dengan `aud: customer`, dan sebaliknya.
- Mencegah token pelanggan yang bocor/dicuri dipakai mencoba akses endpoint internal, dan sebaliknya.

```typescript
// Contoh payload JWT
{ sub: customer.id, aud: 'customer', email: customer.email }
{ sub: user.id, aud: 'staff', roles: [...], permissions: [...] }
```

## 8. Spesifikasi API

**Auth — Staf**

| Method | Endpoint                      | Auth                             |
| ------ | ----------------------------- | -------------------------------- |
| POST   | `/auth/staff/invite`          | Admin (permission `user.manage`) |
| POST   | `/auth/staff/set-password`    | Token undangan                   |
| POST   | `/auth/staff/login`           | Publik                           |
| POST   | `/auth/staff/refresh`         | Refresh token                    |
| POST   | `/auth/staff/logout`          | Login                            |
| POST   | `/auth/staff/forgot-password` | Publik                           |
| POST   | `/auth/staff/reset-password`  | Token reset                      |
| GET    | `/auth/staff/me`              | Login                            |

**Auth — Pelanggan**

| Method | Endpoint                             | Auth                  |
| ------ | ------------------------------------ | --------------------- |
| POST   | `/auth/customer/register`            | Publik                |
| POST   | `/auth/customer/verify-email`        | Token verifikasi      |
| POST   | `/auth/customer/resend-verification` | Publik (rate-limited) |
| POST   | `/auth/customer/login`               | Publik                |
| POST   | `/auth/customer/refresh`             | Refresh token         |
| POST   | `/auth/customer/logout`              | Login                 |
| POST   | `/auth/customer/forgot-password`     | Publik                |
| POST   | `/auth/customer/reset-password`      | Token reset           |
| GET    | `/auth/customer/me`                  | Login                 |

**Dashboard Pelanggan**

| Method | Endpoint         | Catatan                                                |
| ------ | ---------------- | ------------------------------------------------------ |
| GET    | `/me/orders`     | Filter otomatis by `customer_id` dari token            |
| GET    | `/me/orders/:id` | 403 kalau `customer_id` order tidak cocok dengan token |
| GET    | `/me/profile`    | Data profil pelanggan sendiri                          |
| PATCH  | `/me/profile`    | Update profil sendiri                                  |

## 9. RBAC — Tidak Berubah dari PRD Generik

Struktur `roles`, `permissions`, `user_roles`, `role_permissions`, guard `@Permissions(...)`, dan konvensi `<module>.<action>` tetap mengikuti PRD auth generik §7.2. Dokumen ini menegaskan RBAC tersebut **khusus untuk tabel `users` (staf)** — tidak dipakai sama sekali untuk `customers`.

## 10. Keamanan Tambahan

- Rate limiting terpisah untuk `/auth/customer/*` dan `/auth/staff/*` — trafik pelanggan jauh lebih tinggi, jangan sampai satu limit saling mengganggu.
- Response forgot-password tetap seragam (tidak membocorkan email terdaftar atau tidak), berlaku di kedua alur.
- Endpoint invite staf wajib tercatat di audit trail: siapa admin yang invite, kapan, role apa yang diberikan.
- Endpoint `/me/*` pelanggan **tidak boleh** menerima `customerId` dari body/query — id pelanggan selalu diambil dari token, supaya tidak bisa diakali dengan mengganti id di request.

## 11. Kriteria Penerimaan

**Staf**

- [ ] Tidak ada cara membuat akun `users` baru selain lewat endpoint invite yang butuh permission admin
- [ ] Token staf ditolak di endpoint pelanggan, dan sebaliknya (§7.1)
- [ ] Akun staf baru tidak bisa login sebelum set password dari link undangan

**Pelanggan**

- [ ] Pelanggan bisa register, verifikasi email, dan login tanpa approval admin
- [ ] `GET /me/orders` tidak pernah mengembalikan order milik `customer_id` lain
- [ ] Mengubah `customerId` di request body/query tidak berpengaruh ke hasil — id selalu diambil dari token

## 12. Pertanyaan Terbuka (perlu diputuskan tim)

- Apakah pelanggan perlu verifikasi nomor HP juga (OTP WhatsApp), atau email saja cukup?
- Apakah staf dan pelanggan memakai front-end/domain yang sama atau dipisah (mis. `app.domain.com` vs `domain.com/dashboard`)?
- Apakah data pelanggan lama (kalau sudah ada sebelum tabel `customers` ini dibuat) perlu proses migrasi/backfill?

---

_Dokumen ini adalah addendum dari PRD auth generik (v1.1) dan hasil diskusi perbaikan alur register/role. Bagian yang belum final ada di §12._
