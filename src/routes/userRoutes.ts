/** @format */

import express from "express";
import {
    getAllProductsOfUser,
    getShippingAddressOfUser,
    updateUserController,
} from "../controllers/users/index";

const router = express.Router();

router.get("/products/:id", getAllProductsOfUser);
router.get("/shipping-addresses/:id", getShippingAddressOfUser);
router.put("/clerk/:id", updateUserController);

export default router;
