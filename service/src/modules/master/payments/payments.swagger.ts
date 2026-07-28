import { applyDecorators } from "@nestjs/common";
import {
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllPayments() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar semua pembayaran (DP & pelunasan)" }),
    ApiQueryPagination({
      sortFields: ["paidAt", "createdAt", "amount"],
      extraQueries: [
        {
          name: "invoiceId",
          required: false,
          type: String,
          description: "Filter berdasarkan ID faktur (UUID)",
        },
        {
          name: "type",
          required: false,
          enum: ["DP", "PARTIAL", "FULL"],
          description: "Filter tipe pembayaran",
        },
        {
          name: "paymentMethod",
          required: false,
          enum: ["CASH", "TRANSFER", "QRIS"],
          description: "Filter metode pembayaran",
        },
      ],
    }),
    ApiResponse({
      status: 200,
      description: "Daftar pembayaran berhasil diambil",
    }),
  );
}

export function ApiFindPaymentById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Detail pembayaran berdasarkan ID" }),
    ApiResponse({ status: 200, description: "Detail pembayaran ditemukan" }),
    ApiResponse({ status: 404, description: "Pembayaran tidak ditemukan" }),
  );
}

export function ApiCreatePayment() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary:
        "Catat pembayaran baru (DP/partial/full) dengan upload bukti. Auto-update status faktur.",
    }),
    ApiConsumes("multipart/form-data"),
    ApiBody({
      schema: {
        type: "object",
        required: ["invoiceId", "amount", "paymentMethod", "type"],
        properties: {
          invoiceId: {
            type: "string",
            format: "uuid",
            description: "ID Faktur",
          },
          amount: { type: "number", description: "Nominal pembayaran" },
          paymentMethod: {
            type: "string",
            enum: ["CASH", "TRANSFER", "QRIS"],
            description: "Metode pembayaran",
          },
          type: {
            type: "string",
            enum: ["DP", "PARTIAL", "FULL"],
            description: "Tipe pembayaran",
          },
          paidAt: {
            type: "string",
            format: "date-time",
            description: "Tanggal & waktu pembayaran (default: sekarang)",
          },
          notes: { type: "string", description: "Catatan pembayaran" },
          proof: {
            type: "string",
            format: "binary",
            description: "Bukti pembayaran (gambar, max 5MB)",
          },
        },
      },
    }),
    ApiResponse({ status: 201, description: "Pembayaran berhasil dicatat" }),
    ApiResponse({
      status: 400,
      description: "Faktur tidak ditemukan / nominal melebihi sisa",
    }),
    ApiResponse({ status: 409, description: "Faktur sudah lunas/dibatalkan" }),
  );
}

export function ApiDeletePayment() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Hapus pembayaran (hanya jika faktur belum LUNAS)",
    }),
    ApiResponse({ status: 200, description: "Pembayaran berhasil dihapus" }),
    ApiResponse({ status: 404, description: "Pembayaran tidak ditemukan" }),
    ApiResponse({
      status: 409,
      description: "Faktur sudah LUNAS, tidak bisa hapus",
    }),
  );
}
