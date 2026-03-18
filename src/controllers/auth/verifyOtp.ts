/** @format */

import { Request, Response } from "express";
import { VerificationCodeType } from "../../generated/prisma/client";
import { verifyOtpSchema } from "../../schemas/auth";
import { createVerificationCode, verifyCode } from "../../lib/auth";

/**
 * POST /auth/verify-otp
 * Body: { email, otp }
 */
const verifyOtpController = async (req: Request, res: Response) => {
    try {
        const parsed = verifyOtpSchema.safeParse(req.body);
        if (!parsed.success) {
            return res
                .status(400)
                .json({ error: parsed.error.flatten().fieldErrors });
        }

        const { email, otp } = parsed.data;

        const verified = await verifyCode(
            email,
            otp,
            VerificationCodeType.FORGOT_PASSWORD,
        );

        if (!verified) {
            return res.status(400).json({ error: "Invalid or expired OTP." });
        }

        // Issue a RESET_PASSWORD grant so the reset step can proceed
        await createVerificationCode(
            email,
            VerificationCodeType.RESET_PASSWORD,
        );

        return res.status(200).json({
            message: "OTP verified. You may now reset your password.",
        });
    } catch (error) {
        console.error("[verify otp]", error);
        return res.status(500).json({ error: "Internal server error." });
    }
};

export default verifyOtpController;
