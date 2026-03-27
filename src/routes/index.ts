/** @format */

import express from "express";
import productRoutes from "./productRoutes";
import userRoutes from "./userRoutes";
import orderRoutes from "./orderRoutes";
import paymentRoutes from "./paymentInitRoute";
import reviewRoutes from "./reviewRoutes";
import shippingAddressRoutes from "./shippingAddressRoutes";
import authRoutes from "./authRoutes";

const router = express.Router();

//TODO: implement auth middleware
router.use("/auth", authRoutes);
// router.use("/products", productRoutes);
// router.use("/payment", paymentRoutes);
// router.use("/users", userRoutes);
// router.use("/orders", orderRoutes);
// router.use("/reviews", reviewRoutes);

// router.use("/shipping-addresses", shippingAddressRoutes);

export default router;
