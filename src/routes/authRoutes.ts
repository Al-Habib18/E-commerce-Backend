/** @format */

import { Router } from "express";
import {
    // verifyOtpController,
    registerController,
    loginController,
    logoutController,
    refreshTokenController,
    // forgotPasswordController,
    // resetPasswordController,
} from "../controllers/auth";
import { authenticate } from "../middleware";

const router = Router();

router.post("/registration", registerController);
router.post("/login", loginController);
router.post("/refresh", refreshTokenController);
router.post("/logout", authenticate, logoutController);

// router.post("/forgot-password", forgotPasswordController);
// router.post("/verify-otp", verifyOtpController);
// router.post("/reset-password", resetPasswordController);

// POST /auth/forgot-password  → createVerificationCode(FORGOT_PASSWORD) → email OTP
// POST /auth/verify-otp       → verifyCode(FORGOT_PASSWORD) → createVerificationCode(RESET_PASSWORD)
// POST /auth/reset-password   → hasVerifiedGrant(RESET_PASSWORD) → update password → consumeVerifiedGrant

export default router;
