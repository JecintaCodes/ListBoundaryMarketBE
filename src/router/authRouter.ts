import { loginUser, registerUser, updateUserRole, verifyEmail } from "../controller/userController.js";
import { Router } from "express";

const authRouter = Router();
authRouter.route("/verify-email").post(verifyEmail);
authRouter.route("/auth").post(registerUser);
authRouter.route("/login").post(loginUser);
authRouter.route("/update-role").patch(updateUserRole);
export default authRouter