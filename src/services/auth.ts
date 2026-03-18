/** @format */

import { prisma } from "./prisma";
import { VerificationCodeType } from "../generated/prisma/client";
import {
    generateVerificationCode,
    getRefreshToken,
    generateHash,
    hasMatched,
} from "../utils/token";
import { TokenPayload } from "../types/index";
import { RegisterInput } from "../schemas/auth";

const OTP_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

// ---------------------------------------------------------------------------
// REGISTER USER
// ---------------------------------------------------------------------------

const registerUser = async (input: RegisterInput) => {
    const { fullName, email, phoneNumber, password } = input;

    const existingEmail = await prisma.user.findUnique({
        where: { email },
        select: { id: true },
    });

    if (existingEmail) throw new Error("EMAIL_TAKEN");

    if (phoneNumber) {
        const existingPhone = await prisma.user.findUnique({
            where: { phoneNumber },
            select: { id: true },
        });
        if (existingPhone) throw new Error("PHONE_TAKEN");
    }

    const hashedPassword = await generateHash(password);

    const user = await prisma.user.create({
        data: {
            fullName,
            email,
            phoneNumber: phoneNumber ?? null,
            password: hashedPassword,
        },
        select: {
            id: true,
            fullName: true,
            email: true,
            phoneNumber: true,
            role: true,
            createdAt: true,
        },
    });

    return user;
};

// ---------------------------------------------------------------------------
// Verification Code
// ---------------------------------------------------------------------------

const createVerificationCode = async (
    email: string,
    type: VerificationCodeType,
) => {
    await prisma.verificationCode.deleteMany({
        where: { email, type, verified: false },
    });

    const otp = generateVerificationCode();
    const otpHash = await generateHash(otp);

    await prisma.verificationCode.create({
        data: {
            email,
            otp: otpHash,
            type,
            expiresAt: new Date(Date.now() + OTP_EXPIRY_MS),
        },
    });

    return otp;
};

const verifyCode = async (
    email: string,
    otp: string,
    type: VerificationCodeType,
) => {
    const code = await prisma.verificationCode.findFirst({
        where: {
            email,
            type,
            verified: false,
            expiresAt: { gt: new Date() },
        },
        orderBy: { createdAt: "desc" },
    });

    if (!code) return null;

    const isMatch = await hasMatched(otp, code.otp);
    if (!isMatch) return null;

    return prisma.verificationCode.update({
        where: { id: code.id },
        data: { verified: true },
    });
};

const hasVerifiedGrant = async (email: string, type: VerificationCodeType) => {
    const grant = await prisma.verificationCode.findFirst({
        where: {
            email,
            type,
            verified: true,
            expiresAt: { gt: new Date() },
        },
    });

    return grant !== null;
};

const consumeVerifiedGrant = async (
    email: string,
    type: VerificationCodeType,
) => {
    await prisma.verificationCode.deleteMany({
        where: { email, type, verified: true },
    });
};

// ---------------------------------------------------------------------------
// Refresh Token
// ---------------------------------------------------------------------------

const createRefreshToken = async (data: TokenPayload) => {
    try {
        const token = getRefreshToken(data);

        return await prisma.refreshToken.create({
            data: {
                token,
                userId: data.userId,
                expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
            },
        });
    } catch (error) {
        console.error("[createRefreshToken]", error);
        return null;
    }
};

const getRefreshTokenByToken = async (token: string) => {
    try {
        return await prisma.refreshToken.findUnique({
            where: { token },
        });
    } catch (error) {
        console.error("[getRefreshTokenByToken]", error);
        return null;
    }
};

const deleteRefreshTokenById = async (id: string) => {
    try {
        const exists = await prisma.refreshToken.findUnique({ where: { id } });
        if (!exists) throw new Error("Refresh token not found.");

        await prisma.refreshToken.delete({ where: { id } });
        return true;
    } catch (error) {
        console.error("[deleteRefreshTokenById]", error);
        return null;
    }
};

const deleteRefreshTokenByUserId = async (userId: string) => {
    try {
        await prisma.refreshToken.deleteMany({ where: { userId } });
        return true;
    } catch (error) {
        console.error("[deleteRefreshTokenByUserId]", error);
        return null;
    }
};

export {
    registerUser,
    createVerificationCode,
    verifyCode,
    hasVerifiedGrant,
    consumeVerifiedGrant,
    createRefreshToken,
    getRefreshTokenByToken,
    deleteRefreshTokenById,
    deleteRefreshTokenByUserId,
};
