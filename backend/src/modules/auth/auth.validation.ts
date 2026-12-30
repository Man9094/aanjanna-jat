import { z } from "zod";

export const loginSchema = z
  .object({
    username: z.string().trim().min(1, "Username is required").max(100).optional(),
    identifier: z.string().trim().min(1).max(100).optional(),
    password: z.string().min(1, "Password is required").max(128),
  })
  .refine((data) => Boolean(data.username || data.identifier), {
    message: "Username is required",
    path: ["username"],
  });

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(128),
});
