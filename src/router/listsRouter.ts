import { Router } from "express";
import { saveUserList } from "../controller/listsController.js";

const listRouter = Router();

listRouter.route("/list").post(saveUserList)

export default listRouter