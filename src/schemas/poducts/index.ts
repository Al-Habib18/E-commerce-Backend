/** @format */

import { z } from "zod";
import { Category } from "../../generated/prisma/enums";

// ─── Image Schemas ────────────────────────────────────────────────────────────

export const createProductImageSchema = z.object({
    url: z.string().url("Invalid image URL"),
    altText: z.string().max(255).optional(),
    isPrimary: z.boolean().optional().default(false),
    order: z.number().int().min(0).optional().default(0),
});

export const updateProductImageSchema = createProductImageSchema.partial();

// ─── Product Schemas ──────────────────────────────────────────────────────────

export const createProductSchema = z.object({
    name: z.string().min(1, "Name is required").max(255),
    description: z.string().min(1, "Description is required"),
    price: z.number().positive("Price must be positive"),
    discount: z.number().min(0).max(100).optional(),
    category: z.nativeEnum(Category),
    stock: z.number().int().min(0, "Stock cannot be negative"),
    images: z.array(createProductImageSchema).optional().default([]),
});
export const createProductBodySchema = createProductSchema.omit({
    images: true,
});

export const updateProductSchema = createProductSchema
    .omit({ images: true })
    .partial();

export const productIdSchema = z.object({
    id: z.string().cuid("Invalid product ID"),
});

export const listProductsSchema = z.object({
    category: z.nativeEnum(Category).optional(),
    minPrice: z.number().positive().optional(),
    maxPrice: z.number().positive().optional(),
    inStock: z.boolean().optional(),
    sortBy: z
        .enum(["price", "rating", "createdAt"])
        .optional()
        .default("createdAt"),
    sortDir: z.enum(["asc", "desc"]).optional().default("desc"),
    page: z.number().int().min(1).optional().default(1),
    limit: z.number().int().min(1).max(100).optional().default(20),
});

// ─── Types ────────────────────────────────────────────────────────────────────

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type ListProductsInput = z.infer<typeof listProductsSchema>;
