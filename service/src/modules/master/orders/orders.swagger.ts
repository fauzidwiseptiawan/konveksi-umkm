import { applyDecorators } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiResponse } from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllOrders() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Daftar semua order dengan filter status & rentang tanggal",
    }),
    ApiQueryPagination({
      sortFields: [
        "orderNumber",
        "totalAmount",
        "orderedAt",
        "deliveredAt",
        "createdAt",
        "updatedAt",
      ],
      extraQueries: [
        {
          name: "status",
          required: false,
          enum: [
            "PENDING",
            "CONFIRMED",
            "DESIGN",
            "IN_PRODUCTION",
            "QC",
            "READY",
            "DELIVERED",
            "CANCELLED",
          ],
          description: "Filter status order",
        },
        {
          name: "customerId",
          required: false,
          type: String,
          description: "Filter order berdasarkan ID pelanggan (UUID)",
        },
        {
          name: "startDate",
          required: false,
          type: String,
          description: "Tanggal awal rentang filter order (YYYY-MM-DD)",
        },
        {
          name: "endDate",
          required: false,
          type: String,
          description: "Tanggal akhir rentang filter order (YYYY-MM-DD)",
        },
      ],
    }),
    ApiResponse({ status: 200, description: "Daftar order berhasil diambil" }),
  );
}

export function ApiFindOrderById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Detail order berdasarkan ID (include items & invoice)",
    }),
    ApiResponse({ status: 200, description: "Detail order ditemukan" }),
    ApiResponse({ status: 404, description: "Order tidak ditemukan" }),
  );
}

export function ApiCreateOrder() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary:
        "Buat order baru (items dikirim sekaligus, harga auto dari produk atau override)",
    }),
    ApiResponse({ status: 201, description: "Order berhasil dibuat" }),
    ApiResponse({
      status: 400,
      description: "Customer/produk tidak ditemukan",
    }),
  );
}

export function ApiUpdateOrder() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Update order (hanya saat status PENDING)" }),
    ApiResponse({ status: 200, description: "Order berhasil diupdate" }),
    ApiResponse({ status: 404, description: "Order tidak ditemukan" }),
    ApiResponse({ status: 409, description: "Order bukan berstatus PENDING" }),
  );
}

export function ApiChangeOrderStatus() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary:
        "Ubah status order (CONFIRMED -> auto buat invoice). Validasi transisi status ketat.",
    }),
    ApiResponse({ status: 200, description: "Status order berhasil diubah" }),
    ApiResponse({ status: 404, description: "Order tidak ditemukan" }),
    ApiResponse({
      status: 409,
      description: "Transisi status tidak diperbolehkan",
    }),
  );
}

export function ApiDeleteOrder() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Hapus order (hanya jika status CANCELLED atau DELIVERED)",
    }),
    ApiResponse({ status: 200, description: "Order berhasil dihapus" }),
    ApiResponse({ status: 404, description: "Order tidak ditemukan" }),
    ApiResponse({
      status: 409,
      description: "Order tidak bisa dihapus karena status masih aktif",
    }),
  );
}
