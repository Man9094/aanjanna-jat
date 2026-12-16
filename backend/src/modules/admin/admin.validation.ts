import { z } from "zod";

export const createAdminSchema = z.object({
  username: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username may only contain letters, numbers, dots, underscores, and hyphens"
    ),
  email: z.string().email().max(255).optional(),
  name: z.string().min(2).max(100),
  password: z.string().min(8).max(128),
  role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR", "VIEWER"]).default("ADMIN"),
});

export const updateAdminStatusSchema = z
  .object({
    isActive: z.boolean().optional(),
    role: z.enum(["SUPER_ADMIN", "ADMIN", "EDITOR", "VIEWER"]).optional(),
    name: z.string().min(2).max(100).optional(),
  })
  .refine(
    (data) =>
      data.isActive !== undefined ||
      data.role !== undefined ||
      data.name !== undefined,
    { message: "At least one field (isActive, role, or name) must be provided" }
  );
