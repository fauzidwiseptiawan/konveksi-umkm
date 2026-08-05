import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const PermissionItemSchema = z.object({
  id: z.string().describe("ID unik permission"),
  name: z.string().describe("Nama permission (contoh: Lihat Pesanan)"),
  code: z.string().describe("Kode permission (contoh: order.view)"),
  module: z.string().describe("Modul sistem (contoh: ORDER)"),
  action: z.string().describe("Aksi (contoh: VIEW)"),
});

export class PermissionItemDto extends createZodDto(PermissionItemSchema) {}

export const RoleItemSchema = z.object({
  id: z.string().describe("ID unik role"),
  name: z.string().describe("Nama role"),
  code: z.string().describe("Kode role"),
  description: z.string().nullable().describe("Deskripsi role"),
  createdAt: z.date().describe("Waktu role dibuat"),
  updatedAt: z.date().describe("Waktu role terakhir diperbarui"),
  permissions: z.array(PermissionItemSchema).describe("Daftar permission yang dimiliki role ini"),
  _count: z
    .object({
      users: z.number().describe("Jumlah user yang ditugasi role ini"),
    })
    .optional(),
});

export class RoleItemDto extends createZodDto(RoleItemSchema) {}
