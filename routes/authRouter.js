import express from "express";
import { signUp, logIn } from "../controllers/authController.js";

const authRouter = express.Router();

authRouter.route("/register").post(signUp);

authRouter.route("/login").post(logIn);

export default authRouter;
