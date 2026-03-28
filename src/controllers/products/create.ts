/** @format */

import { Request, Response } from "express";

import { createProductBodySchema } from "../../schemas/poducts";
import { createProduct } from "../../services/products";
import uploadToCloudinary from "../../utils/uploadToCloudinary";


// ─── Controller ───────────────────────────────────────────────────────────────

const createProductController = async (req: Request, res: Response) => {
    try {
        const files = req.files as Express.Multer.File[] | undefined;

        // ── 1. Parse & validate body ──────────────────────────────────────────────
        const parsed = createProductBodySchema.safeParse({
            ...req.body,
            price: Number(req.body.price),
            discount: req.body.discount ? Number(req.body.discount) : undefined,
            stock: Number(req.body.stock),
        });

        if (!parsed.success) {
            res.status(400).json({
                success: false,
                message: "Validation failed",
                errors: parsed.error.flatten().fieldErrors,
            });
            return;
        }

        // ── 2. Upload all images to Cloudinary in parallel ────────────────────────
        let images: {
            url: string;
            altText?: string;
            isPrimary: boolean;
            order: number;
        }[] = [];

        if (files && files.length > 0) {
            const uploadResults = await Promise.all(
                files.map((file) =>
                    uploadToCloudinary(file.buffer, file.originalname),
                ),
            );

            images = uploadResults.map((result, index) => ({
                url: result.url,
                altText: files[index].originalname,
                isPrimary: index === 0, // first image is primary
                order: index,
            }));
        }

        // ── 3. Create product + images in DB ──────────────────────────────────────
        const userId = req.user!.id; // from JWT auth middleware

        const product = await createProduct(userId, {
            ...parsed.data,
            images,
        });

        res.status(201).json({
            success: true,
            message: "Product created successfully",
            data: product,
        });
    } catch (error) {
        console.error("[createProductController]", error);
        res.status(500).json({
            success: false,
            message: "Internal server error",
        });
    }
};

export default createProductController;
