/** @format */

// controllers/auth/register.controller.ts
import { Request, Response } from "express";
import { registerSchema } from "../../schemas/auth";
import { createVerificationCode, registerUser } from "../../services/auth";
import { VerificationCodeType } from "../../generated/prisma/enums";
// import { registerSchema } from "../../schemas/auth.schema";
// import { registerUser } from "../../lib/auth.lib";
// import { createVerificationCode } from "../../lib/token.lib";
// import { VerificationCodeType } from "../../generated/prisma/client";

const registerController = async (
    req: Request,
    res: Response,
): Promise<void> => {
    try {
        const parsed = registerSchema.safeParse(req.body);

        if (!parsed.success) {
            res.status(400).json({
                message: "Invalid request body.",
                error: "BAD_REQUEST",
                details: parsed.error.flatten().fieldErrors,
            });
            return;
        }

        const user = await registerUser(parsed.data);

        // send email verification OTP
        const otp = await createVerificationCode(
            user.email,
            VerificationCodeType.REGISTRATION,
        );

        // TODO: send otp via email (plug in your mail service here)
        console.log(`OTP for ${user.email}: ${otp}`);

        res.status(201).json({
            message: "Registration successful. Please verify your email.",
            data: user,
        });
    } catch (error) {
        if (error instanceof Error) {
            if (error.message === "EMAIL_TAKEN") {
                res.status(409).json({
                    message: "An account with this email already exists.",
                    error: "EMAIL_TAKEN",
                });
                return;
            }

            if (error.message === "PHONE_TAKEN") {
                res.status(409).json({
                    message:
                        "An account with this phone number already exists.",
                    error: "PHONE_TAKEN",
                });
                return;
            }
        }

        console.error("[registerController]", error);
        res.status(500).json({
            message: "An unexpected error occurred.",
            error: "INTERNAL_SERVER_ERROR",
        });
    }
};

export default registerController;
