import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllProducts() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar semua produk (barang jual)" }),
    ApiQueryPagination({
      sortFields: [
        "name",
        "sku",
        "price",
        "unit",
        "status",
        "createdAt",
        "updatedAt",
      ],
      extraQueries: [
        {
          name: "status",
          required: false,
          enum: ["ACTIVE", "INACTIVE"],
          description: "Filter status produk (ACTIVE / INACTIVE)",
        },
      ],
    }),
    ApiResponse({ status: 200, description: "Daftar produk berhasil diambil" }),
  );
}

export function ApiFindProductById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Detail produk berdasarkan ID (include BOM)" }),
    ApiResponse({ status: 200, description: "Detail produk ditemukan" }),
    ApiResponse({ status: 404, description: "Produk tidak ditemukan" }),
  );
}

export function ApiCreateProduct() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Tambah produk baru" }),
    ApiResponse({ status: 201, description: "Produk berhasil dibuat" }),
    ApiResponse({ status: 409, description: "SKU produk sudah digunakan" }),
  );
}

export function ApiUpdateProduct() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Update data produk" }),
    ApiResponse({ status: 200, description: "Produk berhasil diupdate" }),
    ApiResponse({ status: 404, description: "Produk tidak ditemukan" }),
    ApiResponse({ status: 409, description: "SKU produk sudah digunakan" }),
  );
}

export function ApiDeleteProduct() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Hapus produk (soft delete, cek order aktif)" }),
    ApiResponse({ status: 200, description: "Produk berhasil dihapus" }),
    ApiResponse({
      status: 409,
      description: "Produk tidak bisa dihapus karena masih ada di order aktif",
    }),
    ApiResponse({ status: 404, description: "Produk tidak ditemukan" }),
  );
}

export function ApiGetProductMaterials() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Lihat BOM (Bill of Materials) produk" }),
    ApiResponse({
      status: 200,
      description: "Daftar BOM produk berhasil diambil",
    }),
    ApiResponse({ status: 404, description: "Produk tidak ditemukan" }),
  );
}

export function ApiSetProductMaterials() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Set/replace BOM produk (replace semua sekaligus)",
    }),
    ApiResponse({ status: 200, description: "BOM produk berhasil diupdate" }),
    ApiResponse({ status: 400, description: "Barang baku tidak ditemukan" }),
    ApiResponse({ status: 404, description: "Produk tidak ditemukan" }),
  );
}
