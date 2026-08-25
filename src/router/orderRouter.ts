import { Router } from "express";
import { createOrder, getAllOrdersAdmin, getMarketLists, getMarketMasterList, getMyOrders, payForOrder, updateOrderStatus } from "../controller/orderController.js";
import { protect , authorize} from "../middleware/authMiddleware.js";

const orderRouter = Router();

orderRouter.post("/order", createOrder);
orderRouter.patch("/status/:orderId", updateOrderStatus); // PATCH is better for partial updates
orderRouter.post("/pay", protect, payForOrder);

orderRouter.get("/my-orders", protect, getMyOrders);
orderRouter.get(
    "/market-list", 
    protect, 
    authorize("admin", "shopper"), 
    getMarketMasterList
);
// orderRouter.get(
//     "/admin/all", 
//     protect, 
//     authorize("admin"), 
//     getAllOrdersAdmin
// );
orderRouter.route("/get-mak-lists",) .get( getMarketLists);

export default orderRouter;
