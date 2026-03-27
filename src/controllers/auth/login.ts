/** @format */

import { Request, Response } from "express";
import { userLoginSchema } from "../../schemas/auth";
import { getAccessToken, hasMatched } from "../../utils/token";
import { getUserByEmail } from "../../services/users";
import { createRefreshToken } from "../../services/auth";
// import { createRefreshToken } from "../../lib/auth";
// import { getAccountByEmail } from "../../lib/account";

const loginController = async (req: Request, res: Response) => {
    try {
        const parsedBody = userLoginSchema.safeParse(req.body);
        if (!parsedBody.success) {
            res.status(400).json({ message: parsedBody.error.message });
            return;
        }

        const { email, password } = parsedBody.data;

        const account = await getUserByEmail(email);
        if (!account) {
            res.status(404).json({ message: "User not found" });
            return;
        }

        const isPasswordValid = await hasMatched(password, account.password);
        if (!isPasswordValid) {
            res.status(401).json({ message: "Invalid password" });
            return;
        }

        const payload = {
            userId: account.id,
            role: account.role,
            email: account.email,
            isEmailVerified: account.isEmailVerified,
        };

        const [accessToken, refreshToken] = await Promise.all([
            getAccessToken(payload),
            createRefreshToken(payload),
        ]);

        if (!refreshToken) {
            res.status(500).json({ message: "Failed to create session" });
            return;
        }

        res.status(200).json({
            message: "Login successful",
            data: {
                accessToken,
                refreshToken: refreshToken.token,
                expiresIn: 15 * 60, // 900 seconds — useful for frontend countdown
            },
        });
    } catch (err) {
        console.error("loginController error:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};

export default loginController;
