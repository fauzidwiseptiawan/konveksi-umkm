import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllRawMaterials() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar semua barang baku" }),
    ApiQueryPagination({
      sortFields: [
        "name",
        "code",
        "unit",
        "stock",
        "minStock",
        "createdAt",
        "updatedAt",
      ],
      extraQueries: [
        {
          name: "lowStock",
          required: false,
          type: Boolean,
          description:
            "Filter khusus barang baku yang stoknya di bawah minimum (true)",
        },
      ],
    }),
    ApiResponse({
      status: 200,
      description: "Daftar barang baku berhasil diambil",
    }),
  );
}

export function ApiFindRawMaterialById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Detail barang baku berdasarkan ID (include BOM usage)",
    }),
    ApiResponse({ status: 200, description: "Detail barang baku ditemukan" }),
    ApiResponse({ status: 404, description: "Barang baku tidak ditemukan" }),
  );
}

export function ApiCreateRawMaterial() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Tambah barang baku baru" }),
    ApiResponse({ status: 201, description: "Barang baku berhasil dibuat" }),
    ApiResponse({
      status: 409,
      description: "Kode barang baku sudah digunakan",
    }),
  );
}

export function ApiUpdateRawMaterial() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Update data barang baku" }),
    ApiResponse({ status: 200, description: "Barang baku berhasil diupdate" }),
    ApiResponse({ status: 404, description: "Barang baku tidak ditemukan" }),
    ApiResponse({
      status: 409,
      description: "Kode barang baku sudah digunakan",
    }),
  );
}

export function ApiAdjustRawMaterialStock() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary:
        "Adjust stok barang baku (delta positif = tambah, negatif = kurangi)",
    }),
    ApiResponse({
      status: 200,
      description: "Stok barang baku berhasil di-adjust",
    }),
    ApiResponse({ status: 400, description: "Stok tidak mencukupi" }),
    ApiResponse({ status: 404, description: "Barang baku tidak ditemukan" }),
  );
}

export function ApiDeleteRawMaterial() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Hapus barang baku (soft delete, cek penggunaan BOM)",
    }),
    ApiResponse({ status: 200, description: "Barang baku berhasil dihapus" }),
    ApiResponse({
      status: 409,
      description:
        "Barang baku tidak bisa dihapus karena masih dipakai di BOM produk",
    }),
    ApiResponse({ status: 404, description: "Barang baku tidak ditemukan" }),
  );
}
