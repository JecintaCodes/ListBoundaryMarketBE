import { Router } from "express";
import { 
    createProduct, 
    getAllProducts, 
    getProductsByCategories, 
    searchProducts
} from "../controller/productController.js";

const productRouter = Router();

productRouter.route("/product").post(createProduct)
productRouter.route("/get-prod").get(getAllProducts)

productRouter.post("/suggestions", getProductsByCategories);
productRouter.get("/search", searchProducts);
export default productRouter;