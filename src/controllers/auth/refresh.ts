/** @format */

import { Request, Response } from "express";
import {
    getRefreshTokenByToken,
    createRefreshToken,
    deleteRefreshTokenById,
} from "../../lib/auth";
import { decodeToken, getAccessToken } from "../../utils/token";

// Refresh token rotation — old token is deleted, new pair issued
const refreshController = async (req: Request, res: Response) => {
    try {
        const { refreshToken } = req.body;
        if (!refreshToken) {
            res.status(400).json({ message: "Refresh token required" });
            return;
        }

        // 1. Verify it's a valid JWT and not tampered
        let decoded;
        try {
            decoded = decodeToken(refreshToken);
        } catch {
            res.status(401).json({
                message: "Invalid or expired refresh token",
            });
            return;
        }

        // 2. Check it actually exists in DB (not already rotated/logged out)
        const storedToken = await getRefreshTokenByToken(refreshToken);
        if (!storedToken) {
            res.status(401).json({
                message: "Refresh token revoked or not found",
            });
            return;
        }

        // 3. Check DB-level expiry
        if (storedToken.expiresAt < new Date()) {
            await deleteRefreshTokenById(storedToken.id);
            res.status(401).json({ message: "Refresh token expired" });
            return;
        }

        const payload = {
            accountId: decoded.accountId,
            role: decoded.role,
            hospitalId: decoded.hospitalId,
        };

        // 4. Rotate — delete old, issue new refresh token
        await deleteRefreshTokenById(storedToken.id);
        const [newAccessToken, newRefreshToken] = await Promise.all([
            getAccessToken(payload),
            createRefreshToken(payload),
        ]);

        if (!newRefreshToken) {
            res.status(500).json({ message: "Failed to rotate session" });
            return;
        }

        res.status(200).json({
            message: "Token refreshed",
            data: {
                accessToken: newAccessToken,
                refreshToken: newRefreshToken.token,
                expiresIn: 15 * 60,
            },
        });
    } catch (err) {
        console.error("refreshController error:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export default refreshController;
