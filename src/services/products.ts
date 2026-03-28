/** @format */

import {
    CreateProductInput,
    ListProductsInput,
    UpdateProductInput,
} from "../schemas/poducts";
import { prisma } from "./prisma";

// ─── Create ───────────────────────────────────────────────────────────────────

export const createProduct = async (
    userId: string,
    data: CreateProductInput,
) => {
    const { images, ...productData } = data;

    return await prisma.product.create({
        data: {
            ...productData,
            userId,
            images: {
                create: images,
            },
        },
        include: { images: { orderBy: { order: "asc" } } },
    });
};

// ─── Read ─────────────────────────────────────────────────────────────────────

export const getProductById = async (id: string) => {
    return await prisma.product.findUnique({
        where: { id },
        include: {
            images: { orderBy: { order: "asc" } },
            reviews: true,
        },
    });
};

export const listProducts = async (filters: ListProductsInput) => {
    const {
        category,
        minPrice,
        maxPrice,
        inStock,
        sortBy,
        sortDir,
        page,
        limit,
    } = filters;
    const skip = (page - 1) * limit;

    const where = {
        ...(category && { category }),
        ...(minPrice !== undefined || maxPrice !== undefined
            ? {
                  price: {
                      ...(minPrice && { gte: minPrice }),
                      ...(maxPrice && { lte: maxPrice }),
                  },
              }
            : {}),
        ...(inStock !== undefined && {
            stock: inStock ? { gt: 0 } : { equals: 0 },
        }),
    };

    const [products, total] = await Promise.all([
        prisma.product.findMany({
            where,
            include: { images: { where: { isPrimary: true }, take: 1 } },
            orderBy: { [sortBy]: sortDir },
            skip,
            take: limit,
        }),
        prisma.product.count({ where }),
    ]);

    return {
        products,
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
    };
};

export const getProductsByUser = async (userId: string) => {
    return await prisma.product.findMany({
        where: { userId },
        include: { images: { orderBy: { order: "asc" } } },
        orderBy: { createdAt: "desc" },
    });
};

// ─── Update ───────────────────────────────────────────────────────────────────

export const updateProduct = async (id: string, data: UpdateProductInput) => {
    return await prisma.product.update({
        where: { id },
        data,
        include: { images: { orderBy: { order: "asc" } } },
    });
};

// ─── Images ───────────────────────────────────────────────────────────────────

export const addProductImage = async (
    productId: string,
    data: {
        url: string;
        altText?: string;
        isPrimary?: boolean;
        order?: number;
    },
) => {
    // If new image is primary, demote all others first
    if (data.isPrimary) {
        await prisma.productImage.updateMany({
            where: { productId },
            data: { isPrimary: false },
        });
    }

    return await prisma.productImage.create({ data: { ...data, productId } });
};

export const deleteProductImage = async (imageId: string) => {
    return await prisma.productImage.delete({ where: { id: imageId } });
};

export const setPrimaryImage = async (productId: string, imageId: string) => {
    await prisma.productImage.updateMany({
        where: { productId },
        data: { isPrimary: false },
    });

    return await prisma.productImage.update({
        where: { id: imageId },
        data: { isPrimary: true },
    });
};

// ─── Delete ───────────────────────────────────────────────────────────────────

export const deleteProduct = async (id: string) => {
    return await prisma.product.delete({ where: { id } });
};
