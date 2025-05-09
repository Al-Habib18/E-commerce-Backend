/** @format */

import { Request, Response } from "express";

import { updateReviewById as updateReview } from "../../services/reviews";
import { findReviewById } from "../../services/reviews";
import { badRequest } from "../../utils/request";
import { idSchema } from "../../schemas/index";

const updateReviewById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const result = idSchema.safeParse(id);
        if (!result.success) return badRequest(res, result.error.message);

        const review = await findReviewById(id);
        if (!review) {
            return res.status(404).json({ message: "No review found" });
        }

        const updatedReview = await updateReview(id, req.body);
        return res.status(200).json({
            message: "Review updated successfully",
            data: updatedReview,
        });
    } catch (error) {
        return res.status(500).json({ error });
    }
};

export default updateReviewById;
