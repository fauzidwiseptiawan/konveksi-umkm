import { applyDecorators } from "@nestjs/common";
import { ApiQuery, ApiQueryOptions } from "@nestjs/swagger";

export function ApiQueryPagination(options?: {
  sortFields?: string[];
  extraQueries?: ApiQueryOptions[];
}) {
  const { sortFields = ["createdAt", "updatedAt"], extraQueries = [] } =
    options || {};

  const defaultQueries = [
    ApiQuery({
      name: "page",
      required: false,
      type: Number,
      description: "Nomor halaman (mulai dari 1)",
      example: 1,
    }),
    ApiQuery({
      name: "limit",
      required: false,
      type: Number,
      description: "Jumlah data per halaman (maksimal 100)",
      example: 10,
    }),
    ApiQuery({
      name: "sort",
      required: false,
      enum: sortFields,
      description: "Kolom pengurutan data",
    }),
    ApiQuery({
      name: "order",
      required: false,
      enum: ["asc", "desc"],
      description: "Arah pengurutan (asc: terlama/A-Z, desc: terbaru/Z-A)",
      example: "desc",
    }),
    ApiQuery({
      name: "search",
      required: false,
      type: String,
      description: "Kata kunci pencarian",
    }),
    ApiQuery({
      name: "include",
      required: false,
      type: Boolean,
      description: "Sertakan relasi pada hasil result (default: true)",
      example: true,
    }),
  ];

  const extraDecorators = extraQueries.map((q) => ApiQuery(q));

  return applyDecorators(...defaultQueries, ...extraDecorators);
}
