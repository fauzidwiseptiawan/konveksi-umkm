import { z } from "zod";
import { createZodDto } from "nestjs-zod";

const OrderItemSchema = z.object({
  productId: z.string().uuid(),
  size: z
    .enum(["XS", "S", "M", "L", "XL", "XXL", "XXXL", "FREE_SIZE"])
    .optional(),
  quantity: z.number().int().positive(),
  unitPrice: z.number().min(0).optional(), // opsional: jika tidak diisi, diambil dari harga produk
  notes: z.string().max(500).optional(),
});

export const CreateOrderSchema = z
  .object({
    customerId: z.string().uuid(),
    notes: z.string().max(2000).optional(),
    orderedAt: z.coerce.date().optional(),
    deadline: z.coerce.date().optional(),
    sablonTechnique: z.string().max(100).optional(),
    colorCount: z.number().int().positive().optional(),
    estimatedProductionTime: z.string().max(100).optional(),
    materialStandard: z.string().max(100).optional(),
    dpPercentage: z.number().int().min(0).max(100).optional(),
    items: z
      .array(OrderItemSchema)
      .min(1, "Order harus memiliki minimal 1 item"),
  })
  .strict();

export class CreateOrderDto extends createZodDto(CreateOrderSchema) {}
export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
