import { z } from "zod";

export const loginSchema = z
  .object({
    email: z.string().trim().min(1).max(255).optional(),
    username: z.string().trim().min(1).max(100).optional(),
    identifier: z.string().trim().min(1).max(255).optional(),
    password: z.string().min(1, "Password required").max(128),
  })
  .refine((data) => Boolean(data.identifier || data.email || data.username), {
    message: "Username or email is required",
    path: ["email"],
  });

export const updatePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password required"),
  newPassword: z
    .string()
    .min(8, "New password must be at least 8 characters")
    .max(128),
});
