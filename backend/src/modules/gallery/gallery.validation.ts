import { z } from "zod";

const galleryCategoryEnum = z.enum([
  "events",
  "heritage",
  "cultural",
  "sports",
  "community",
  "historical",
]);

export const createGalleryAlbumSchema = z.object({
  title: z.string().min(2).max(200),
  titleHi: z.string().max(200).optional(),
  titleGu: z.string().max(200).optional(),
  cover: z.string().min(1, "Cover image URL or path is required").max(500),
  category: galleryCategoryEnum.default("events"),
  date: z.string().max(50).optional(),
  isPublished: z.boolean().default(true),
});

export const updateGalleryAlbumSchema = createGalleryAlbumSchema.partial();

export const createGalleryImageSchema = z.object({
  albumId: z.string().max(60).optional(),
  src: z.string().min(1, "Image URL or path is required").max(500),
  alt: z.string().min(2).max(250),
  title: z.string().min(2).max(200),
  titleHi: z.string().max(200).optional(),
  category: galleryCategoryEnum.default("events"),
  date: z.string().max(50).optional(),
  width: z.number().int().min(100).max(10000).default(1200),
  height: z.number().int().min(100).max(10000).default(900),
  isPublished: z.boolean().default(true),
});

export const updateGalleryImageSchema = createGalleryImageSchema.partial();
