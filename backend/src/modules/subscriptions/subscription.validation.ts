import { z } from "zod";

export const subscribeSchema = z.object({
  email: z.string().email("Valid email address is required").max(255),
  source: z
    .enum(["newsletter", "matrimonial", "business-directory", "careers"])
    .default("newsletter"),
  name: z.string().max(100).optional(),
  phone: z.string().max(20).optional(),
});
