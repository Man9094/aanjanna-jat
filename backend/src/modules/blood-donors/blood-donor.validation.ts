import { z } from "zod";

export const BLOOD_GROUPS = [
  "A+",
  "A-",
  "B+",
  "B-",
  "AB+",
  "AB-",
  "O+",
  "O-",
] as const;

export const registerDonorSchema = z.object({
  name: z.string().min(2, "Full name is required").max(100),
  phone: z
    .string()
    .min(10, "Valid 10-digit phone number required")
    .max(15)
    .regex(/^[0-9+ -]+$/, "Invalid phone format"),
  email: z.string().email().max(255).optional().or(z.literal("")),
  bloodGroup: z.enum(BLOOD_GROUPS),
  village: z.string().max(100).optional(),
  city: z.string().min(2, "City or district is required").max(100),
  district: z.string().max(100).optional(),
  state: z.string().max(100).default("Rajasthan"),
  gotra: z.string().max(50).optional(),
});

export const reviewDonorSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  isAvailable: z.boolean().optional(),
});
