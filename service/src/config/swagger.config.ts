import { INestApplication } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import { patchNestJsSwagger } from "nestjs-zod";

/**
 * Pengaturan Dokumentasi Swagger OpenAPI secara terpisah yang presisi dan presisi mencocokkan @ApiTags controller
 */
export function setupSwagger(app: INestApplication, port: number): void {
  // Patch NestJS Swagger untuk integrasi Zod Schema
  patchNestJsSwagger();

  const config = new DocumentBuilder()
    .setTitle("Sistem Manajemen Order & Produksi Konveksi UMKM API")
    .setDescription(
      `### API Documentation & Specification - Konveksi Jaya Platform

Selamat datang di Dokumentasi API Resmi **Sistem Manajemen Order & Produksi Sablon & Konveksi UMKM**.

#### 🔑 Fitur Utama Sistem:
- **Authentication & Security**: Autentikasi JWT (Access + Refresh Token Cookie), Password Hashing (Argon2), & RBAC Guard.
- **Master Data**: Pengelolaan Pelanggan (Customer), Bahan Baku (Raw Material), Produk (Product), & Bill of Materials (BOM).
- **Order & Production Tracking**: Manajemen Pesanan, Log Tahap Produksi (Checklist per Shift), & Multi-versi Approval Desain.
- **Smart Vector Upload & Mockup Preview**: Upload file vektor (AI, EPS, SVG, PDF) dengan background processing async (BullMQ + Sharp) & snapshot placement 2D/3D.
- **Invoice & Payments**: Penerbitan Faktur, Tracking DP (Down Payment), & Pelunasan.
- **Reports & Analytics**: Dashboard 4 Pilar (Eksekutif, Produksi, Material & Stok, Penjualan & Keuangan AR Aging).

#### 🛡️ Panduan Autentikasi:
Gunakan tombol **Authorize** di atas untuk memasukkan JWT Access Token dari endpoint \`POST /api/v1/auth/login\`. Format: \`Bearer <access_token>\`.`,
    )
    .setVersion("1.0.0")
    .setContact(
      "Tim Developer Konveksi Jaya",
      "https://konveksijaya.com",
      "support@konveksijaya.com",
    )
    .setLicense(
      "Proprietary / Internal Use Only",
      "https://konveksijaya.com/terms",
    )
    .addServer(`http://localhost:${port}`, "Local Development Environment")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        name: "Authorization",
        description: "Masukkan JWT Access Token (Format: Bearer <token>)",
        in: "header",
      },
      "bearer",
    )
    .addTag("Authentication - Staff", "Endpoint Autentikasi, Login, Reset Password & Profile untuk Staff & Admin Konveksi")
    .addTag("Authentication - Customer", "Endpoint Autentikasi, Register, Login, Email Verification & Reset Password untuk Pelanggan / Customer")
    .addTag("Users", "Manajemen Akun Pengguna, Profil & Hak Peran Operasional")
    .addTag("Roles & Permissions", "Manajemen Role-Based Access Control (RBAC) & Hak Akses User")
    .addTag("Customers", "Manajemen Data Pelanggan / Client Konveksi")
    .addTag("Raw Materials", "Manajemen Stok & Harga Bahan Baku (Kain, Tinta, Aksesoris)")
    .addTag("Products", "Manajemen Katalog Produk & Komposisi Bahan (BOM)")
    .addTag("Orders", "Manajemen Order Pesanan, Status Transaksi, & Item Pesanan")
    .addTag("Designs", "Smart Vector Upload, Processing Job Async, Mockup Preview 2D/3D, & Approval Desain")
    .addTag("Invoices", "Penerbitan & Pelunasan Faktur Tagihan")
    .addTag("Payments", "Pencatatan Pembayaran DP & Pelunasan Transaksi")
    .addTag("Stock Movements", "Manajemen Pergerakan & Histori Stok Bahan (In, Out, Waste)")
    .addTag("Production Logs", "Tracking Tahap Produksi & Log Operasional Pabrik")
    .addTag("System Settings", "Pengaturan Profil Konveksi, Rekening, NPWP, & Preferensi Sistem")
    .addTag("Customer Dashboard", "Endpoint Portal & Dashboard Pelanggan (Profil, Order Saya, Chat Konsultasi, & Approval/Revisi Desain Public)")
    .addTag("Realtime Chat & CS", "Endpoint Manajemen Percakapan & Chat Realtime Customer Service (Staff CS)")
    .addTag("Reports & Analytics", "Dashboard 4 Pilar (Eksekutif, Produksi, Inventori, Penjualan, Keuangan AR Aging)")
    .addTag("Health & Infrastructure Check", "Pengecekan Kesehatan Server & Koneksi Database")
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup("docs", app, document, {
    customSiteTitle: "Konveksi Jaya API Documentation",
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: "none",
      filter: true,
      displayRequestDuration: true,
      showCommonExtensions: true,
    },
  });
}
