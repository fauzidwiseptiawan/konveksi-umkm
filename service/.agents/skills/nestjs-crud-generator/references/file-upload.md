# Panduan Pengelolaan & Upload File — File Upload & Storage

## Overview

Sistem ini mendukung penyimpanan berkas (file storage) lokal dengan pemrosesan berkas terpusat melalui utility `StorageUtil`. Fitur utama meliputi kompresi gambar otomatis ke format modern (WebP), penyesuaian ukuran gambar (resize), pembersihan berkas lama secara otomatis saat pembaruan, dan penanganan berkas non-gambar tanpa kompresi.

---

## 1. Prinsip Utama Pengelolaan Berkas

1. **Memory Storage:** Upload berkas menggunakan driver `memoryStorage()` dari Multer agar file disimpan sementara di RAM sebagai `Buffer` untuk divalidasi dan diproses sebelum ditulis ke disk.
2. **Validasi Ketat:** Setiap upload berkas wajib divalidasi menggunakan `ParseFilePipe` bawaan NestJS untuk membatasi ukuran berkas (`MaxFileSizeValidator`) dan tipe berkas (`FileTypeValidator`).
3. **Normalisasi Direktori:** Folder penyimpanan akhir akan otomatis diarahkan ke dalam subdirektori `uploads/` (misal: `uploads/avatars`, `uploads/documents`).
4. **Pembersihan Berkas:** Saat mengganti/mengupdate berkas lama, berkas fisik yang lama harus dihapus dari disk untuk mencegah penumpukan file sampah.

---

## 2. API Utility `StorageUtil`

Semua logika penyimpanan didelegasikan ke `StorageUtil` yang terletak di [storage.util.ts](file:///Users/rezkikarmila/fauzi/programing/admin-genrator-crud/src/common/utils/storage.util.ts).

### A. Metode Gambar (Image Handling)

#### `saveAndCompressImage(file, targetSubFolder, options)`
Mengompresi buffer gambar, mengubah format ke WebP, melakukan resize, dan menyimpannya secara aman di direktori target.
- **Parameters:**
  - `file`: `Express.Multer.File`
  - `targetSubFolder` (opsional): folder tujuan (default: `"avatars"`).
  - `options` (opsional): `{ maxWidth?: number, maxHeight?: number, quality?: number }` (default: max 800x800, quality 80).
- **Return:** `Promise<string>` - relative path hasil upload (misal: `/uploads/avatars/avatar-12345.webp`).

#### `updateAndCompressImage(newFile, oldRelativePath, targetSubFolder, options)`
Mengupdate file gambar: menghapus file lama jika ada, kemudian mengompresi dan menyimpan file baru. Jika file baru tidak disediakan (`null` atau `undefined`), akan mengembalikan path lama tanpa melakukan perubahan.

---

### B. Metode Berkas Umum (General File Handling)

#### `saveFile(file, targetSubFolder)`
Menyimpan file apa adanya (tanpa kompresi) ke direktori target dengan mempertahankan ekstensi berkas aslinya.
- **Parameters:**
  - `file`: `Express.Multer.File`
  - `targetSubFolder` (opsional): folder tujuan (default: `"files"`).
- **Return:** `Promise<string>` - relative path hasil upload (misal: `/uploads/files/document-12345.pdf`).

#### `updateFile(newFile, oldRelativePath, targetSubFolder)`
Mengupdate file umum: menghapus file lama jika ada, kemudian menyimpan file baru. Jika file baru tidak ada, mengembalikan path lama.

---

### C. Metode Helper Lainnya

#### `deleteFile(relativePath)`
Menghapus file secara aman dari sistem berdasarkan relative path database jika file tersebut ada di sistem.

#### `getFullUrl(relativePath, appUrl)`
Mengubah path relatif (misal: `/uploads/avatars/abc.webp`) menjadi URL absolut siap saji (misal: `http://localhost:3000/uploads/avatars/abc.webp`).

#### `getAbsolutePath(relativePath)`
Mengubah path relatif database menjadi path file sistem absolut (untuk operasi fs internal).

---

## 3. Contoh Implementasi

### A. Di Controller (Dengan Validasi & Swagger)

Gunakan `FileInterceptor` untuk menangani upload file tunggal dan `ParseFilePipe` untuk validasi berkas.

```typescript
import {
  Controller,
  Patch,
  UploadedFile,
  UseInterceptors,
  ParseFilePipe,
  MaxFileSizeValidator,
  FileTypeValidator,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiConsumes, ApiBody } from "@nestjs/swagger";

@Patch("profile/avatar")
@UseInterceptors(FileInterceptor("file"))
@ApiConsumes("multipart/form-data")
@ApiBody({
  schema: {
    type: "object",
    properties: {
      file: {
        type: "string",
        format: "binary",
      },
    },
  },
})
async updateAvatar(
  @UploadedFile(
    new ParseFilePipe({
      validators: [
        new MaxFileSizeValidator({ maxSize: 2 * 1024 * 1024 }), // 2MB
        new FileTypeValidator({ fileType: /image\/(jpeg|png|webp|gif)/ }),
      ],
      fileIsRequired: true,
    }),
  )
  file: Express.Multer.File,
) {
  return this.authService.updateAvatar(file);
}
```

### B. Di Service

Panggil `StorageUtil` untuk memproses dan memperbarui data file pada database.

```typescript
import { Injectable } from "@nestjs/common";
import { StorageUtil } from "../../common/utils/storage.util";

@Injectable()
export class UsersService {
  async updateAvatar(userId: number, file: Express.Multer.File) {
    const user = await this.usersRepository.findById(userId);
    
    // updateAndCompressImage akan otomatis menghapus file lama jika user.avatarUrl ada
    const newAvatarUrl = await StorageUtil.updateAndCompressImage(
      file,
      user.avatarUrl,
      "avatars",
      { maxWidth: 500, maxHeight: 500, quality: 80 }
    );

    return this.usersRepository.update(userId, { avatarUrl: newAvatarUrl });
  }
}
```
