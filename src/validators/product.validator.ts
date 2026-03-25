import { z } from "zod"

export const createProductSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100),
  description: z.string().min(10, "Description must be at least 10 characters"),
  price: z.number().min(0, "Price must be positive"),
  category: z.string().min(1, "Category is required"),
  tags: z.array(z.string()).optional().default([]),
  featured: z.boolean().optional().default(false),
})

export const updateProductSchema = createProductSchema.partial()

export const querySchema = z.object({
  page: z.string().optional().default("1"),
  limit: z.string().optional().default("10"),
  category: z.string().optional(),
  search: z.string().optional(),
  minPrice: z.string().optional(),
  maxPrice: z.string().optional(),
  sort: z.enum(["newest", "oldest", "price_asc", "price_desc", "popular"]).optional().default("newest"),
  featured: z.string().optional(),
})