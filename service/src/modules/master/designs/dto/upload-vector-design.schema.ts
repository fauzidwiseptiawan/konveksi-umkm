import { z } from "zod";
import { createZodDto } from "nestjs-zod";

export const UploadVectorDesignSchema = z.object({
  notes: z.string().optional(),
});

export class UploadVectorDesignDto extends createZodDto(UploadVectorDesignSchema) {}
