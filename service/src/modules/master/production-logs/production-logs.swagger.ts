import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllProductionLogs() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Daftar semua log produksi (filter per order/tahap/status)",
    }),
    ApiQueryPagination({
      sortFields: ["createdAt", "stage", "status"],
      extraQueries: [
        {
          name: "orderId",
          required: false,
          type: String,
          description: "Filter berdasarkan ID order (UUID)",
        },
        {
          name: "stage",
          required: false,
          enum: [
            "SCREEN_PREP",
            "SETUP",
            "PRINTING",
            "CURING",
            "QC_CHECK",
            "PACKING",
          ],
          description: "Filter berdasarkan tahap produksi",
        },
        {
          name: "status",
          required: false,
          enum: ["PENDING", "IN_PROGRESS", "DONE", "SKIPPED"],
          description: "Filter berdasarkan status tahap",
        },
      ],
    }),
    ApiResponse({
      status: 200,
      description: "Daftar log produksi berhasil diambil",
    }),
  );
}

export function ApiFindProductionLogById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Detail log produksi berdasarkan ID" }),
    ApiResponse({ status: 200, description: "Detail log produksi ditemukan" }),
    ApiResponse({ status: 404, description: "Log produksi tidak ditemukan" }),
  );
}

export function ApiFindProductionLogsByOrder() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary: "Semua tahap produksi untuk satu order (checklist)",
    }),
    ApiResponse({
      status: 200,
      description: "Daftar tahap produksi order ditemukan",
    }),
  );
}

export function ApiUpdateProductionLog() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary:
        "Update status tahap produksi (PENDING → IN_PROGRESS → DONE/SKIPPED). Auto-set timestamp.",
    }),
    ApiResponse({
      status: 200,
      description: "Status tahap produksi berhasil diupdate",
    }),
    ApiResponse({ status: 404, description: "Log produksi tidak ditemukan" }),
  );
}
