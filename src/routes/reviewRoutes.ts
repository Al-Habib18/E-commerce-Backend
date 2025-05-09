/** @format */

import express from "express";
import createReview from "../controllers/reviews/createReview";
import getReviewById from "../controllers/reviews/getReviewById";
import updateReviewById from "../controllers/reviews/updateReviewById";
import deleteReviewById from "../controllers/reviews/deleteReviewById";

const router = express.Router();

router.post("/", createReview);

router.get("/:id", getReviewById);
router.put("/:id", updateReviewById);
router.delete("/:id", deleteReviewById);

export default router;
