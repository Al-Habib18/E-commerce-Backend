/**
 * @format
 */

import { z } from "zod";
import { Role } from "../../generated/prisma/enums";

// ── Base ─────────────────────────────────────────────────────────────────────

export const userBaseSchema = z.object({
    fullName: z
        .string()
        .min(2, "Full name must be at least 2 characters")
        .max(100),

    email: z.string().email(),

    phoneNumber: z
        .string()
        .regex(/^\+?[0-9]{7,15}$/, "Invalid phone number")
        .optional(),

    password: z
        .string()
        .min(6, "Password must be at least 6 characters")
        .optional(),

    avatar: z.string().url().optional(),

    role: z.nativeEnum(Role).optional(),

    isActive: z.boolean().optional(),
    isEmailVerified: z.boolean().optional(),
    isPhoneVerified: z.boolean().optional(),
});

// ── Create ────────────────────────────────────────────────────────────────────

export const CreateUserInput = userBaseSchema
    .extend({
        password: z
            .string()
            .min(6, "Password must be at least 6 characters")
            .optional(), // nullable in DB (OAuth case)
    })
    .refine(
        (data) => data.email || data.phoneNumber,
        "Either email or phone number is required",
    );

// ── Update ────────────────────────────────────────────────────────────────────

export const UpdateUserInput = userBaseSchema
    .partial()
    .refine(
        (data) => Object.keys(data).length > 0,
        "At least one field must be provided for update",
    );

// ── List / Query ──────────────────────────────────────────────────────────────

export const ListUsersQuery = z.object({
    role: z.nativeEnum(Role).optional(),

    isActive: z
        .union([z.boolean(), z.string()])
        .transform((val) => (typeof val === "string" ? val === "true" : val))
        .optional(),

    page: z
        .union([z.number(), z.string()])
        .transform((val) => Number(val))
        .refine((val) => val > 0, "Page must be greater than 0")
        .default(1),

    limit: z
        .union([z.number(), z.string()])
        .transform((val) => Number(val))
        .refine((val) => val > 0 && val <= 100, "Limit must be 1-100")
        .default(10),
});

// ── Types (optional but recommended) ──────────────────────────────────────────

export type CreateUserInput = z.infer<typeof CreateUserInput>;
export type UpdateUserInput = z.infer<typeof UpdateUserInput>;
export type ListUsersQuery = z.infer<typeof ListUsersQuery>;
