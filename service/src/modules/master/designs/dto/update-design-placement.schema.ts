import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UpdateDesignPlacementSchema = z.object({
  templateId: z.string().uuid("ID Mockup template harus berupa UUID valid"),
  positionX: z.number({ required_error: "Posisi X wajib diisi" }),
  positionY: z.number({ required_error: "Posisi Y wajib diisi" }),
  scale: z.number().positive().default(1.0),
  rotation: z.number().default(0.0),
  blendMode: z.string().default("multiply"),
  canvasDimensions: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
  }),
});

export class UpdateDesignPlacementDto extends createZodDto(UpdateDesignPlacementSchema) {}
