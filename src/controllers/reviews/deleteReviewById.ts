/** @format */

import { Request, Response } from "express";

import { deleteReview, findReviewById } from "../../services/reviews";
import { badRequest } from "../../utils/request";
import { idSchema } from "../../schemas/index";

const deleteReviewById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const result = idSchema.safeParse(id);
        if (!result.success) return badRequest(res, result.error.message);

        const review = await findReviewById(id);
        if (!review) {
            return res.status(404).json({ message: "No review found" });
        }
        await deleteReview(id);
        return res.status(200).json({ message: "Review deleted successfully" });
    } catch (error) {
        console.log("error in deleting review by id", error);
        return res.status(500).json({ error });
    }
};

export default deleteReviewById;
