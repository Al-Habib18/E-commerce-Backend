/** @format */

import { OrderStatus, PaymentStatus } from "@prisma/client";
import prisma from "../services/prisma";

const seedOrders = async () => {
    await prisma.order.createMany({
        data: [
            {
                id: "1",
                userId: "user_1",
                shippingAddressId: "addr_1",
                productIds: ["prod_1", "prod_2"],
                quantity: 2,
                totalAmount: 20.99,
                orderStatus: OrderStatus.SHIPPED,
                paymentStatus: PaymentStatus.PAID,
            },
            {
                id: "2",
                userId: "user_2",
                shippingAddressId: "addr_2",
                productIds: ["prod_3", "prod_4"],
                quantity: 2,
                totalAmount: 49.99,
                orderStatus: OrderStatus.PENDING,
                paymentStatus: PaymentStatus.UNPAID,
            },
        ],
    });
};

export default seedOrders;
