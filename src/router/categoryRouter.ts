import { Router } from "express";
import { createCategory, getCategories } from "../controller/categoryController.js";

const categoryRouter = Router();

categoryRouter.route("/category").post(createCategory)
categoryRouter.route("/all-cat").get(getCategories)

export default categoryRouter