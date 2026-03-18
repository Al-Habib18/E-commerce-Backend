/** @format */

import { Request, Response } from "express";
import { VerificationCodeType } from "../../generated/prisma/client";
import { resetPasswordSchema } from "../../schemas/auth";
import { hasVerifiedGrant, consumeVerifiedGrant } from "../../lib/auth";
import { generateHash } from "../../utils/token";
import { prisma } from "../../lib/prisma";

/**
 * POST /auth/reset-password
 */
const resetPasswordController = async (req: Request, res: Response) => {
    try {
        const parsed = resetPasswordSchema.safeParse(req.body);
        if (!parsed.success) {
            return res
                .status(400)
                .json({ error: parsed.error.flatten().fieldErrors });
        }

        const { email, password } = parsed.data;

        const grantValid = await hasVerifiedGrant(
            email,
            VerificationCodeType.RESET_PASSWORD,
        );

        if (!grantValid) {
            return res.status(400).json({
                error: "Reset session is invalid or expired. Please request a new OTP.",
            });
        }

        const account = await prisma.account.findUnique({
            where: { email },
            select: { id: true },
        });

        if (!account) {
            return res.status(400).json({ error: "Account not found." });
        }

        const newPasswordHash = await generateHash(password);

        await prisma.$transaction([
            prisma.account.update({
                where: { id: account.id },
                data: { password: newPasswordHash },
            }),
            prisma.refreshToken.deleteMany({
                where: { accountId: account.id },
            }),
        ]);

        await consumeVerifiedGrant(email, VerificationCodeType.RESET_PASSWORD);

        return res
            .status(200)
            .json({ message: "Password reset successfully." });
    } catch (error) {
        console.error("[resetPassword]", error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

export default resetPasswordController;
