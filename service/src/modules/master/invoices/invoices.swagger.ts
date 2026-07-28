import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllInvoices() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar semua faktur (invoice)" }),
    ApiQueryPagination({
      sortFields: [
        "invoiceNumber",
        "issuedAt",
        "dueAt",
        "paidAt",
        "createdAt",
        "updatedAt",
      ],
      extraQueries: [
        {
          name: "status",
          required: false,
          enum: ["UNPAID", "PARTIAL_PAID", "PAID", "CANCELLED"],
          description: "Filter status pembayaran faktur",
        },
      ],
    }),
    ApiResponse({ status: 200, description: "Daftar faktur berhasil diambil" }),
  );
}

export function ApiFindInvoiceById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Detail faktur berdasarkan ID" }),
    ApiResponse({ status: 200, description: "Detail faktur ditemukan" }),
    ApiResponse({ status: 404, description: "Faktur tidak ditemukan" }),
  );
}

export function ApiCreateInvoice() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Buat faktur manual dari Order" }),
    ApiResponse({ status: 201, description: "Faktur berhasil dibuat" }),
    ApiResponse({ status: 400, description: "Order tidak ditemukan" }),
    ApiResponse({ status: 409, description: "Order sudah memiliki faktur" }),
  );
}

export function ApiMarkInvoicePaid() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Tandai faktur LUNAS (PAID)" }),
    ApiResponse({ status: 200, description: "Faktur berhasil ditandai Lunas" }),
    ApiResponse({ status: 404, description: "Faktur tidak ditemukan" }),
    ApiResponse({
      status: 409,
      description: "Faktur sudah Lunas atau Dibatalkan",
    }),
  );
}

export function ApiCancelInvoice() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Batalkan faktur" }),
    ApiResponse({ status: 200, description: "Faktur berhasil dibatalkan" }),
    ApiResponse({ status: 404, description: "Faktur tidak ditemukan" }),
    ApiResponse({
      status: 409,
      description: "Faktur yang sudah Lunas tidak bisa dibatalkan",
    }),
  );
}
