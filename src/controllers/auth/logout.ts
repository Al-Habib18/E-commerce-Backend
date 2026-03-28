/** @format */

import { Request, Response } from "express";
import { deleteRefreshTokenByUserId } from "../../services/auth";
import { userIdSchema } from "../../schemas/auth";

// Deletes ALL refresh tokens for user — logs out all devices
const logoutController = async (req: Request, res: Response) => {
    try {
        const userId = req.user.userId;
        const parsedId = userIdSchema.safeParse(userId);
        if (!userId || !parsedId.success) {
            res.status(400).json({
                message: "User id validation Failed",
            });
            return;
        }
        await deleteRefreshTokenByUserId(userId);
        res.status(200).json({ message: "Logged out successfully" });
    } catch (err) {
        console.error("logoutController error:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export default logoutController;
