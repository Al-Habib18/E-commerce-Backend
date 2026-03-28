/** @format */

/** @format */

import {
    createProductController,
    getAllProducts,
    getProductById,
    updateProductById,
    deleteProductById,
    getAllReviewsOfProduct,
} from "../controllers/products/index";
import upload from "../middleware/multer";

const router = require("express").Router();
// product.routes.ts
router.post("/", upload.array("images", 5), createProductController);
// router.get("/", listProductsController);
// router.get("/:id", getProductController);
// router.patch("/:id", updateProductController);
// router.delete("/:id", deleteProductController);

// image sub-routes
// router.post("/:id/images", upload.single("image"), addProductImageController);
// router.delete("/:id/images/:imageId", deleteProductImageController);
// router.patch("/:id/images/:imageId/primary", setPrimaryImageController);

export default router;
