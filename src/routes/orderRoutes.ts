/** @format */

import express from "express";
import { requireAuth } from "@clerk/express";

import getAllOrdersController from "../controllers/orders/getAllOrders";
import createOrder from "../controllers/orders/create";
import getOrderById from "../controllers/orders/getOrderById";
import updateOrderById from "../controllers/orders/updateOrderById";
import deleteOrderById from "../controllers/orders/deleteOrderById";

const router = express.Router();

// router.use(requireAuth()); // Optional: uncomment to protect all routes

router.get("/", getAllOrdersController);
router.post("/", createOrder);
router.get("/:id", getOrderById);
router.put("/:id", updateOrderById);
router.delete("/:id", deleteOrderById);

export default router;
