import { z } from "zod";

export const createScholarshipProgramSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens")
    .optional(),
  titleEn: z.string().min(3).max(200),
  titleHi: z.string().min(3).max(200),
  titleGu: z.string().max(200).optional(),
  amount: z.string().min(1).max(50),
  eligibilityEn: z.string().min(3).max(500),
  eligibilityHi: z.string().min(3).max(500),
  eligibilityGu: z.string().max(500).optional(),
  deadline: z.string().min(2).max(100),
  academicYear: z.string().max(30).default("2026-27"),
  isActive: z.boolean().default(true),
});

export const updateScholarshipProgramSchema =
  createScholarshipProgramSchema.partial();

export const applyScholarshipSchema = z.object({
  programId: z.string().max(60).optional(),
  programTitle: z.string().min(2, "Scholarship program is required").max(200),
  studentName: z.string().min(2, "Student full name is required").max(100),
  fatherOrSpouse: z.string().min(2, "Father/Guardian name is required").max(100),
  gotra: z.string().min(2, "Gotra is required").max(50),
  contact: z
    .string()
    .min(10, "Valid mobile number required")
    .max(15)
    .regex(/^[0-9+ -]+$/, "Invalid contact number"),
  email: z.string().email().max(255).optional().or(z.literal("")),
  village: z.string().min(2, "Village is required").max(100),
  district: z.string().min(2, "District is required").max(100),
  state: z.string().min(2, "State is required").max(100),
  institution: z.string().min(2, "School/College/University required").max(200),
  courseOrClass: z.string().min(1, "Class or Course required").max(120),
  percentage: z.number().min(0).max(100),
  familyIncome: z.string().max(80).optional(),
  documentUrl: z.string().url().optional().or(z.literal("")),
  statement: z.string().max(2000).optional(),
});

export const reviewScholarshipApplicationSchema = z.object({
  status: z.enum(["APPROVED", "REJECTED"]),
  note: z.string().max(500).optional(),
});
