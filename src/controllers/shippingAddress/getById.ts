/** @format */

import { Request, Response } from "express";
import { findShippingAddressById } from "../../services/shippingAddress";
import { badRequest } from "../../utils/request";
import { idSchema } from "../../schemas/index";

const getShippingAddressById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const result = idSchema.safeParse(id);
        if (!result.success) return badRequest(res, result.error.message);

        const shippingAddress = await findShippingAddressById(id);

        if (!shippingAddress) {
            return res
                .status(404)
                .json({ message: "No shipping address found" });
        }
        return res.status(200).json({
            message: "Shipping Address retrive successfully",
            data: shippingAddress,
        });
    } catch (error) {
        console.log("error in retriving shipping address", error);
        return res.status(500).json({ error });
    }
};

export default getShippingAddressById;
