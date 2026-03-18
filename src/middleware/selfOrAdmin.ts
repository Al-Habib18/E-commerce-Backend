/** @format */

// src/middlewares/authorize.middleware.ts
import { Request, Response, NextFunction } from "express";
import { Role } from "../generated/prisma/enums";

export const selfOrSuperAdmin = (
    req: Request,
    res: Response,
    next: NextFunction,
): void => {
    try {
        const user = req.user;

        const isSelf = req.params.id === user?.id?.toString();
        const isAdmin = user?.role === Role.ADMIN;

        if (!isSelf && !isAdmin) {
            res.status(403).json({ message: "Forbidden" });
            return;
        }
        next();
    } catch (error) {
        console.error("Self or SUPER_ADMIN middleware error:", error);
        res.status(500).json({
            message:
                "An unexpected error occurred in Self or SUPER_ADMIN middleware",
            error: "INTERNAL_SERVER_ERROR",
        });
    }
};
