import { z } from "zod";

export const createLeaderSchema = z.object({
  name: z.string().min(2).max(100),
  nameHi: z.string().min(2).max(100),
  nameGu: z.string().max(100).optional(),
  designation: z.string().min(2).max(120),
  designationHi: z.string().min(2).max(120),
  designationGu: z.string().max(120).optional(),
  bio: z.string().min(5).max(2000),
  bioHi: z.string().max(2000).optional(),
  image: z.string().max(500).optional(),
  phone: z.string().max(20).optional(),
  email: z.string().email().max(255).optional().or(z.literal("")),
  facebookUrl: z.string().url().optional().or(z.literal("")),
  twitterUrl: z.string().url().optional().or(z.literal("")),
  instagramUrl: z.string().url().optional().or(z.literal("")),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  category: z.enum(["national", "youth", "women", "district"]).default("national"),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const updateLeaderSchema = createLeaderSchema.partial();

export const createExecutiveMemberSchema = z.object({
  name: z.string().min(2).max(100),
  nameHi: z.string().min(2).max(100),
  nameGu: z.string().max(100).optional(),
  designation: z.string().min(2).max(120),
  designationHi: z.string().min(2).max(120),
  designationGu: z.string().max(120).optional(),
  state: z.enum(["gujarat", "mp", "rajasthan"]),
  district: z.string().min(2).max(100),
  phone: z.string().max(20).optional(),
  image: z.string().max(500).optional(),
  sortOrder: z.number().int().default(0),
  isActive: z.boolean().default(true),
});

export const updateExecutiveMemberSchema =
  createExecutiveMemberSchema.partial();
