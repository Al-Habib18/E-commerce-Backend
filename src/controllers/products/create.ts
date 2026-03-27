/** @format */

import { Request, Response } from "express";
import { createProduct as createNewProduct } from "../../services/products";
import { createProductSchema } from "../../schemas/index";
import { badRequest, serverError, unauthorized } from "../../utils/request";
import s3 from "../../config/s3";
import { v4 as uuidv4 } from "uuid";
import { AWS_S3_BUCKET_NAME, AWS_REGION } from "../../config/env";

const createProduct = async (req: Request, res: Response) => {
    try {
        if (!req.body) return badRequest(res, "No body found");
        if (!req.file) return badRequest(res, "No file found");

        const file = req.file;
        const uniqueKey = `products/${uuidv4()}-${file.originalname}`;

        if (!file) return badRequest(res, "No file found");
        if (!file.buffer) return badRequest(res, "No file buffer found");
        if (!file.mimetype) return badRequest(res, "No file mimetype found");


        const imageUrl = `https://${AWS_S3_BUCKET_NAME}.s3.${AWS_REGION}.amazonaws.com/${uniqueKey}`;

        const data = {
            userId,
            name: req.body.name,
            description: req.body.description,
            price: Number(req.body.price),
            discount: Number(req.body.discount),
            category: req.body.category,
            image: imageUrl,
            stock: Number(req.body.stock),
        };
        // Validate product data
        const result = createProductSchema.safeParse(data);
        if (!result.success) return badRequest(res, result.error.message);

        const product = await createNewProduct(result.data);

        res.status(201).json({
            message: "Product created successfully",
            data: product,
        });
    } catch (err) {
        console.error("Error in creating product:", err);
        return serverError(res, "Internal Server Error");
    }
};

export default createProduct;
