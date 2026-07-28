import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const CreateMockupTemplateSchema = z.object({
  productId: z.string().uuid("Product ID harus berupa UUID valid"),
  viewName: z.string().min(1, "Nama tampilan wajib diisi (mis: Depan, Belakang, Lengan)"),
  renderType: z.enum(["TWO_D", "THREE_D"]).default("TWO_D"),
  templateImageUrl: z.string().min(1, "URL gambar template wajib diisi"),
  printAreaCoords: z.object({
    x: z.number(),
    y: z.number(),
    width: z.number().positive(),
    height: z.number().positive(),
    unit: z.enum(["px", "mm"]).default("px"),
  }),
  modelGeometry: z.record(z.any()).optional(),
});

export class CreateMockupTemplateDto extends createZodDto(CreateMockupTemplateSchema) {}
