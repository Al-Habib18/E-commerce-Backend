/** @format */

import { z } from "zod";

export const forgotPasswordSchema = z.object({
    email: z.string().email(),
});

export const verifyOtpSchema = z.object({
    email: z.string().email(),
    otp: z
        .string()
        .length(6, "OTP must be 6 digits")
        .regex(/^\d{6}$/, "OTP must be numeric"),
});

export const resetPasswordSchema = z
    .object({
        email: z.string().email(),
        password: z
            .string()
            .min(8, "Password must be at least 8 characters")
            .regex(/[A-Z]/, "Must contain at least one uppercase letter")
            .regex(/[a-z]/, "Must contain at least one lowercase letter")
            .regex(/[0-9]/, "Must contain at least one number"),
        confirmPassword: z.string(),
    })
    .refine((data) => data.password === data.confirmPassword, {
        message: "Passwords do not match",
        path: ["confirmPassword"],
    });

export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type VerifyOtpInput = z.infer<typeof verifyOtpSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;

export const registerSchema = z.object({
    fullName: z
        .string()
        .trim()
        .min(2, "Full name must be at least 2 characters."),
    email: z.string().trim().email("Invalid email address."),
    phoneNumber: z
        .string()
        .trim()
        .regex(/^\+?[0-9]{10,15}$/, "Invalid phone number.")
        .optional(),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters.")
        .regex(/[A-Z]/, "Must contain at least one uppercase letter.")
        .regex(/[0-9]/, "Must contain at least one number.")
        .regex(/[^a-zA-Z0-9]/, "Must contain at least one special character."),
});

export type RegisterInput = z.infer<typeof registerSchema>;

export const userCreateSchema = z.object({
    name: z.string().min(3).max(100),
    email: z.string().email(),
    password: z.string().min(6).max(30),
});

export const userLoginSchema = z.object({
    email: z.string().email("Invalid email address"),
    password: z.string().min(6, "Password must be at least 6 characters"),
});

export const emailSchema = z.string().email();
export const userIdSchema = z.string({
    message: "Please provide a  valid user id",
});

export const accessTokenSchema = z.object({
    accessToken: z.string(),
});

export const refreshTokenSchema = z.string();
