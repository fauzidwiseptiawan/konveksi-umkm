import { applyDecorators } from "@nestjs/common";
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from "@nestjs/swagger";
import { ApiQueryPagination } from "../../common/decorators/api-query-params.decorator";

export function ApiFindAllUsers() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar semua pengguna terpaginasi" }),
    ApiQueryPagination({
      sortFields: ["name", "email", "createdAt", "updatedAt"],
    }),
    ApiResponse({
      status: 200,
      description: "Daftar pengguna berhasil diambil",
    }),
    ApiResponse({ status: 401, description: "Tidak terotorisasi (Token tidak valid)" }),
    ApiResponse({ status: 403, description: "Akses ditolak (Izin user.view diperlukan)" }),
  );
}

export function ApiFindUserById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Detail akun pengguna berdasarkan ID" }),
    ApiResponse({ status: 200, description: "Detail pengguna ditemukan" }),
    ApiResponse({ status: 404, description: "Pengguna tidak ditemukan" }),
    ApiResponse({ status: 401, description: "Tidak terotorisasi" }),
  );
}

export function ApiCreateUser() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Tambah akun pengguna baru" }),
    ApiConsumes("multipart/form-data"),
    ApiBody({
      schema: {
        type: "object",
        required: ["name", "email", "password", "roleIds"],
        properties: {
          name: { type: "string", example: "Budi Staf Garment" },
          email: { type: "string", example: "budi@konveksi.id" },
          password: { type: "string", example: "Password123!" },
          phoneNumber: { type: "string", example: "081234567890" },
          roleIds: {
            type: "array",
            items: { type: "string" },
            example: ["5d06f053-f71a-4e76-ad52-1c5bf499b9e9"],
            description: "Daftar ID Role yang diberikan",
          },
          isActive: { type: "boolean", example: true },
          avatar: {
            type: "string",
            format: "binary",
            description: "Foto profil avatar (maksimal 2MB, format gambar)",
          },
        },
      },
    }),
    ApiResponse({ status: 201, description: "Pengguna berhasil dibuat" }),
    ApiResponse({ status: 400, description: "Validasi data gagal" }),
    ApiResponse({ status: 409, description: "Email sudah terdaftar" }),
  );
}

export function ApiUpdateUser() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Update data akun pengguna" }),
    ApiConsumes("multipart/form-data"),
    ApiBody({
      schema: {
        type: "object",
        properties: {
          name: { type: "string", example: "Budi Staf Garment" },
          email: { type: "string", example: "budi@konveksi.id" },
          password: { type: "string", example: "PasswordBaru123!" },
          phoneNumber: { type: "string", example: "081234567890" },
          roleIds: {
            type: "array",
            items: { type: "string" },
            example: ["5d06f053-f71a-4e76-ad52-1c5bf499b9e9"],
          },
          isActive: { type: "boolean", example: true },
          avatar: {
            type: "string",
            format: "binary",
            description: "Foto profil avatar baru (maksimal 2MB, format gambar)",
          },
        },
      },
    }),
    ApiResponse({ status: 200, description: "Pengguna berhasil diperbarui" }),
    ApiResponse({ status: 404, description: "Pengguna tidak ditemukan" }),
    ApiResponse({ status: 409, description: "Email sudah digunakan oleh pengguna lain" }),
  );
}

export function ApiDeleteUser() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Hapus akun pengguna" }),
    ApiResponse({ status: 200, description: "Pengguna berhasil dihapus" }),
    ApiResponse({ status: 404, description: "Pengguna tidak ditemukan" }),
    ApiResponse({ status: 401, description: "Tidak terotorisasi" }),
  );
}
