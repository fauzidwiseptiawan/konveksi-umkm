import { z } from "zod";

export const includeQuerySchema = z
  .preprocess((val) => {
    if (val === "true" || val === true || val === "1" || val === 1) return true;
    if (val === "false" || val === false || val === "0" || val === 0)
      return false;
    return undefined;
  }, z.boolean().default(true))
  .describe("Sertakan relasi pada hasil result (default: true)");
