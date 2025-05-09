/** @format */

import { Request, Response } from "express";

import { deleteShippingAddress } from "../../services/shippingAddress";
import { findShippingAddressById } from "../../services/shippingAddress";
import { badRequest } from "../../utils/request";
import { idSchema } from "../../schemas/index";

const deleteShippingAddressById = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const result = idSchema.safeParse(id);
        if (!result.success) return badRequest(res, result.error.message);

        const shippingAddress = await findShippingAddressById(id);
        if (!shippingAddress) {
            return res
                .status(404)
                .json({ message: "No shippingAddress found" });
        }

        await deleteShippingAddress(id);
        return res.status(200).json({ message: "Review deleted successfully" });
    } catch (error) {
        console.log("error in deleting review by id", error);
        return res.status(500).json({ error });
    }
};

export default deleteShippingAddressById;
