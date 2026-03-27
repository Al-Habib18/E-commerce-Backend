/** @format */
/**
 * @format
 */

import { prisma } from "./prisma";
// import { Role } from "../../generated/prisma/enums";
// import {
//     CreateUserInput,
//     UpdateUserInput,
//     ListUsersQuery,
// } from "../../schemas/user";
import { generateHash } from "../utils/token";
import { Role } from "../generated/prisma/enums";
import {
    CreateUserInput,
    ListUsersQuery,
    UpdateUserInput,
} from "../schemas/users";

// ── Selects ───────────────────────────────────────────────────────────────────

const userBaseSelect = {
    id: true,
    fullName: true,
    email: true,
    phoneNumber: true,
    avatar: true,
    role: true,
    isActive: true,
    isEmailVerified: true,
    isPhoneVerified: true,
    lastLoginAt: true,
    createdAt: true,
    updatedAt: true,
} as const;

// ── Create ────────────────────────────────────────────────────────────────────

export const createUser = async (data: CreateUserInput) => {
    const hashedPassword = data.password
        ? await generateHash(data.password)
        : null;

    return prisma.user.create({
        data: {
            fullName: data.fullName,
            email: data.email,
            phoneNumber: data.phoneNumber,
            password: hashedPassword,
            avatar: data.avatar,
            role: data.role ?? Role.CUSTOMER,
        },
        select: userBaseSelect,
    });
};

// ── Read ──────────────────────────────────────────────────────────────────────

export const getUserById = async (id: string) => {
    return prisma.user.findUnique({
        where: { id },
        select: userBaseSelect,
    });
};

export const getUserByEmail = async (email: string) => {
    return prisma.user.findUnique({
        where: { email },
        select: { ...userBaseSelect, password: true }, // include password for auth
    });
};

export const listUsers = async (query: ListUsersQuery) => {
    const { role, isActive, page, limit } = query;
    const skip = (page - 1) * limit;

    const where = {
        ...(role && { role }),
        ...(typeof isActive === "boolean" && { isActive }),
    };

    const [users, total] = await prisma.$transaction([
        prisma.user.findMany({
            where,
            select: userBaseSelect,
            orderBy: { createdAt: "desc" },
            skip,
            take: limit,
        }),
        prisma.user.count({ where }),
    ]);

    return {
        users,
        pagination: {
            total,
            page,
            limit,
            totalPages: Math.ceil(total / limit),
        },
    };
};

// ── Update ────────────────────────────────────────────────────────────────────

export const updateUser = async (id: string, data: UpdateUserInput) => {
    const {
        fullName,
        email,
        phoneNumber,
        avatar,
        isActive,
        isEmailVerified,
        isPhoneVerified,
    } = data;

    return prisma.user.update({
        where: { id },
        data: {
            ...(fullName && { fullName }),
            ...(email && { email }),
            ...(phoneNumber !== undefined && { phoneNumber }),
            ...(avatar !== undefined && { avatar }),
            ...(typeof isActive === "boolean" && { isActive }),
            ...(typeof isEmailVerified === "boolean" && { isEmailVerified }),
            ...(typeof isPhoneVerified === "boolean" && { isPhoneVerified }),
        },
        select: userBaseSelect,
    });
};

// ── Password ──────────────────────────────────────────────────────────────────

export const updateUserPassword = async (id: string, newPassword: string) => {
    const hashed = await generateHash(newPassword);

    return prisma.user.update({
        where: { id },
        data: { password: hashed },
        select: { id: true, email: true },
    });
};

// ── Toggle Active ─────────────────────────────────────────────────────────────

export const toggleUserActive = async (id: string, isActive: boolean) => {
    return prisma.user.update({
        where: { id },
        data: { isActive },
        select: { id: true, email: true, isActive: true },
    });
};

export const deactivateUser = async (id: string) => {
    const user = await prisma.user.findUnique({
        where: { id },
        select: { id: true, isActive: true },
    });

    if (!user) {
        throw new Error("User not found");
    }

    if (!user.isActive) {
        throw new Error("User already inactive");
    }

    return prisma.user.update({
        where: { id },
        data: { isActive: false },
        select: { id: true, email: true, isActive: true },
    });
};

// ── Delete ────────────────────────────────────────────────────────────────────

// Hard delete (if needed)
// export const deleteUser = async (id: string) => {
//     return prisma.user.delete({
//         where: { id },
//         select: { id: true, email: true },
//     });
// };
