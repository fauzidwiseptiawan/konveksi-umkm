import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UserSortField = z.enum([
  "name",
  "email",
  "createdAt",
  "updatedAt",
]);

export const QueryUserSchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .positive()
      .default(1)
      .describe("Nomor halaman (mulai dari 1)"),
    limit: z.coerce
      .number()
      .int()
      .positive()
      .max(100)
      .default(10)
      .describe("Jumlah data per halaman (maksimal 100)"),
    sort: UserSortField.default("createdAt").describe(
      "Kolom pengurutan data",
    ),
    order: z
      .enum(["asc", "desc"])
      .default("desc")
      .describe("Arah pengurutan (asc: A-Z/terlama, desc: Z-A/terbaru)"),
    search: z
      .string()
      .optional()
      .describe("Pencarian berdasarkan nama, email, atau no hp"),
    roleId: z.string().optional().describe("Filter berdasarkan ID Role"),
    isActive: z.coerce
      .boolean()
      .optional()
      .describe("Filter berdasarkan status aktif"),
  })
  .strict();

export class QueryUserDto extends createZodDto(QueryUserSchema) {}
export type QueryUserInput = z.infer<typeof QueryUserSchema>;
