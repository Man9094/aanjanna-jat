import { z } from "zod";

export const submitContactSchema = z.object({
  name: z.string().min(2, "Full name is required").max(100),
  phone: z
    .string()
    .min(10, "Valid mobile number required")
    .max(15)
    .regex(/^[0-9+ -]+$/, "Invalid phone number format"),
  email: z.string().email("Invalid email").max(255).optional().or(z.literal("")),
  subject: z.string().min(2, "Subject is required").max(150),
  message: z.string().min(5, "Message must be at least 5 characters").max(5000),
});

export const updateContactStatusSchema = z.object({
  status: z.enum(["UNREAD", "READ", "RESOLVED"]),
  adminNote: z.string().max(1000).optional(),
});
