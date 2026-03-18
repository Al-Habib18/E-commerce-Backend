/** @format */

import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import { TokenPayload } from "../types";

const JWT_SECRET = process.env.JWT_SECRET ?? "My_Secret_Key";

// ---------------------------------------------------------------------------
// OTP
// ---------------------------------------------------------------------------

/**
 * Cryptographically secure 6-digit OTP.
 */
const generateVerificationCode = (): string => {
    return crypto.randomInt(100000, 999999).toString();
};

// ---------------------------------------------------------------------------
// Hashing
// ---------------------------------------------------------------------------

const generateHash = (payload: string, saltRounds = 10): Promise<string> => {
    return bcrypt.hash(payload, saltRounds);
};

const hasMatched = (raw: string, hash: string): Promise<boolean> => {
    return bcrypt.compare(raw, hash);
};

// ---------------------------------------------------------------------------
// JWT
// ---------------------------------------------------------------------------

const generateToken = (
    data: TokenPayload,
    expiresIn: string | number,
): string => {
    return jwt.sign(
        {
            userId: data.userId,
            role: data.role,
            email: data.email,
            isEmailVerified: data.isEmailVerified,
        },
        JWT_SECRET,
        { expiresIn } as jwt.SignOptions,
    );
};

const getAccessToken = (data: TokenPayload): string => {
    return generateToken(data, "15m");
};

const getRefreshToken = (data: TokenPayload): string => {
    return generateToken(data, "7d");
};

const decodeToken = (token: string): jwt.JwtPayload => {
    return jwt.verify(token, JWT_SECRET) as jwt.JwtPayload;
};

/**
 * Returns true if expired, false if still valid, throws if token is invalid.
 */
const isTokenExpired = (token: string): boolean => {
    const decoded = decodeToken(token);
    if (!decoded.exp) throw new Error("Token has no expiration");
    return Math.floor(Date.now() / 1000) > decoded.exp;
};

export {
    generateVerificationCode,
    generateHash,
    hasMatched,
    generateToken,
    getAccessToken,
    getRefreshToken,
    decodeToken,
    isTokenExpired,
};
