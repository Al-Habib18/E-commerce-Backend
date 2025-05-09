/** @format */

import { Request, Response } from "express";

import { findReviewById } from "../../services/reviews";
import { badRequest } from "../../utils/request";
import { idSchema } from "../../schemas/index";

const getReviewById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const result = idSchema.safeParse(id);
        if (!result.success) return badRequest(res, result.error.message);

        const review = await findReviewById(id);
        if (!review) {
            return res.status(404).json({ message: "No review found" });
        }
        return res
            .status(200)
            .json({ message: "Review retive successfully", data: review });
    } catch (error) {
        return res.status(500).json({ error });
    }
};

export default getReviewById;
