import { applyDecorators } from "@nestjs/common";
import { ApiOperation, ApiResponse, ApiBearerAuth } from "@nestjs/swagger";
import { ApiQueryPagination } from "../../../common/decorators/api-query-params.decorator";

export function ApiFindAllStockMovements() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Daftar semua pergerakan stok bahan baku" }),
    ApiQueryPagination({
      sortFields: ["movedAt", "createdAt", "quantity"],
      extraQueries: [
        {
          name: "type",
          required: false,
          enum: ["IN", "OUT", "WASTE"],
          description: "Filter tipe pergerakan",
        },
        {
          name: "rawMaterialId",
          required: false,
          type: String,
          description: "Filter berdasarkan ID bahan baku (UUID)",
        },
        {
          name: "orderId",
          required: false,
          type: String,
          description: "Filter berdasarkan ID order (UUID)",
        },
      ],
    }),
    ApiResponse({
      status: 200,
      description: "Daftar pergerakan stok berhasil diambil",
    }),
  );
}

export function ApiFindStockMovementById() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({ summary: "Detail pergerakan stok berdasarkan ID" }),
    ApiResponse({
      status: 200,
      description: "Detail pergerakan stok ditemukan",
    }),
    ApiResponse({
      status: 404,
      description: "Pergerakan stok tidak ditemukan",
    }),
  );
}

export function ApiCreateStockMovement() {
  return applyDecorators(
    ApiBearerAuth(),
    ApiOperation({
      summary:
        "Catat pergerakan stok manual (IN: pembelian bahan, OUT: pemakaian, WASTE: waste). Auto-update stok bahan baku.",
    }),
    ApiResponse({
      status: 201,
      description: "Pergerakan stok berhasil dicatat",
    }),
    ApiResponse({
      status: 400,
      description: "Bahan baku tidak ditemukan / stok tidak cukup",
    }),
  );
}
