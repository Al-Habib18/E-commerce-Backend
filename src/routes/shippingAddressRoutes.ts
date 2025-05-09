/** @format */

import express from "express";
import getShippingAddressById from "../controllers/shippingAddress/getById";
import createShippingAddress from "../controllers/shippingAddress/create";
import updateShippingAddressById from "../controllers/shippingAddress/updateById";
import deleteShippingAddressById from "../controllers/shippingAddress/deleteById";

const router = express.Router();

router.post("/", createShippingAddress);

router.get("/:id", getShippingAddressById);
router.put("/:id", updateShippingAddressById);
router.delete("/:id", deleteShippingAddressById);

export default router;
