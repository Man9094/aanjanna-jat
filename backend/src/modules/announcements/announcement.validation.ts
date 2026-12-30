import { z } from "zod";

const categoryEnum = z.enum([
  "announcement",
  "press",
  "notice",
  "achievement",
  "general",
]);

export const createAnnouncementSchema = z.object({
  title: z.string().min(2).max(200),
  titleHi: z.string().max(200).nullable().optional(),
  titleGu: z.string().max(200).nullable().optional(),
  slug: z
    .string()
    .max(160)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase alphanumeric with hyphens")
    .optional(),
  excerpt: z.string().max(500).nullable().optional(),
  excerptHi: z.string().max(500).nullable().optional(),
  content: z.string().min(5).max(15000),
  contentHi: z.string().max(15000).nullable().optional(),
  category: categoryEnum.default("announcement"),
  author: z.string().max(120).default("Anjana Jat Mahasabha"),
  image: z.string().max(500).nullable().optional(),
  featured: z.boolean().default(false),
  isPublished: z.boolean().default(false),
});

export const updateAnnouncementSchema = createAnnouncementSchema.partial();
