/** @format */

import { Request, Response } from "express";
import { getAllShippingAddressesOfUser } from "../../services/shippingAddress";
import { badRequest } from "../../utils/request";
import { idSchema } from "../../schemas/index";

const getShippingAddressOfUser = async (req: Request, res: Response) => {
    try {
        const id = req.params.id;
        const result = idSchema.safeParse(id);
        if (!result.success) return badRequest(res, result.error.message);

        const shippingAddress = await getAllShippingAddressesOfUser(id);

        if (!shippingAddress) badRequest(res, "No shippingAddress found");

        res.status(200).json({
            message: "A List of Products retive Successfully",
            data: shippingAddress,
        });
    } catch (err) {
        console.log("error in getting shipping address of a user", err);
        res.status(500).json({ messge: "Internal Server Error", err });
    }
};

export default getShippingAddressOfUser;
