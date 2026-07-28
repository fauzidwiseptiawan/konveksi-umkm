import { applyDecorators } from "@nestjs/common";
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllCustomers() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar semua pelanggan" }),
    ApiQueryPagination({
      sortFields: ["name", "phone", "email", "createdAt", "updatedAt"],
    }),
    ApiResponse({
      status: 200,
      description: "Daftar pelanggan berhasil diambil",
    }),
  );
}

export function ApiFindCustomerById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Detail pelanggan berdasarkan ID" }),
    ApiResponse({ status: 200, description: "Detail pelanggan ditemukan" }),
    ApiResponse({ status: 404, description: "Pelanggan tidak ditemukan" }),
  );
}

export function ApiCreateCustomer() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Tambah pelanggan baru" }),
    ApiConsumes("multipart/form-data"),
    ApiBody({
      schema: {
        type: "object",
        required: ["name", "phone"],
        properties: {
          name: { type: "string", example: "PT Maju Bersama Garment" },
          phone: { type: "string", example: "081299887766" },
          email: { type: "string", example: "info@majubersama.com" },
          address: { type: "string", example: "Jl. Industri No. 45" },
          npwp: { type: "string", example: "01.234.567.8-012.000" },
          notes: { type: "string", example: "Pelanggan utama" },
          photo: {
            type: "string",
            format: "binary",
            description: "Foto/Logo pelanggan (max 3MB, image)",
          },
        },
      },
    }),
    ApiResponse({ status: 201, description: "Pelanggan berhasil dibuat" }),
    ApiResponse({ status: 400, description: "Validasi gagal" }),
  );
}

export function ApiUpdateCustomer() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Update data pelanggan" }),
    ApiConsumes("multipart/form-data"),
    ApiBody({
      schema: {
        type: "object",
        properties: {
          name: { type: "string", example: "PT Maju Bersama Garment" },
          phone: { type: "string", example: "081299887766" },
          email: { type: "string", example: "info@majubersama.com" },
          address: { type: "string", example: "Jl. Industri No. 45" },
          npwp: { type: "string", example: "01.234.567.8-012.000" },
          notes: { type: "string", example: "Pelanggan utama" },
          photo: {
            type: "string",
            format: "binary",
            description: "Foto/Logo pelanggan (max 3MB, image)",
          },
        },
      },
    }),
    ApiResponse({ status: 200, description: "Pelanggan berhasil diupdate" }),
    ApiResponse({ status: 404, description: "Pelanggan tidak ditemukan" }),
  );
}

export function ApiDeleteCustomer() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Hapus pelanggan (soft delete)" }),
    ApiResponse({ status: 200, description: "Pelanggan berhasil dihapus" }),
    ApiResponse({
      status: 409,
      description: "Pelanggan tidak bisa dihapus karena masih ada order aktif",
    }),
    ApiResponse({ status: 404, description: "Pelanggan tidak ditemukan" }),
  );
}
