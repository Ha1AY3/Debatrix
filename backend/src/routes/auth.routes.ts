import express from "express";
import { getMe, login, logout, register, verifyEmail } from "../controllers/auth.controller.js";
import { loginValidator, registerValidator } from "../validators/auth.validator.js";
import { authUser } from "../middleware/auth.middleware.js";

const authRouter = express.Router();

authRouter.post("/register", registerValidator, register);

authRouter.get("/verify-email", verifyEmail);

authRouter.post("/login", loginValidator, login);

authRouter.get("/", authUser, getMe);

authRouter.post("/logout", logout);
export default authRouter;