// /** @format */

// import { Request, Response } from "express";
// import { VerificationCodeType } from "../../generated/prisma/client";
// import { forgotPasswordSchema } from "../../schemas/auth";
// import { createVerificationCode } from "../../lib/auth";

// import { prisma } from "../../lib/prisma";
// import sendOtpEmail from "../../utils/email";

// /**
//  * POST /auth/forgot-password
//  * Body: { email }
//  */
// const forgotPasswordController = async (req: Request, res: Response) => {
//     try {
//         const parsed = forgotPasswordSchema.safeParse(req.body);
//         if (!parsed.success) {
//             return res
//                 .status(400)
//                 .json({ error: parsed.error.flatten().fieldErrors });
//         }

//         const { email } = parsed.data;

//         const account = await prisma.account.findUnique({
//             where: { email },
//             select: { id: true, isActive: true },
//         });

//         // Always 200 — never reveal whether email exists
//         if (account?.isActive) {
//             const otp = await createVerificationCode(
//                 email,
//                 VerificationCodeType.FORGOT_PASSWORD,
//             );
//             await sendOtpEmail(email, otp);
//         }

//         return res.status(200).json({
//             message:
//                 "If that email is registered, a 6-digit OTP has been sent.",
//         });
//     } catch (error) {
//         console.error("[forget password]", error);
//         return res.status(500).json({ error: "Internal server error." });
//     }
// };

// export default forgotPasswordController;
