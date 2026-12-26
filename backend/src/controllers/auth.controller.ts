import type { Request, Response } from "express";
import userModel from "../models/user.model.js";
import { sendEmail } from "../services/mail.service.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";

export async function register(req: Request, res: Response) {
    const { username, email, password } = req.body;

    const isUserAlreadyExists = await userModel.findOne({
        $or: [{ username }, { email }]
    })

    if (isUserAlreadyExists) {
        return res.status(400).json({
            status: false,
            message: "User already exists"
        })
    }

    const user = await userModel.create({
        username, email, password
    })

    const emailVerificationToken = jwt.sign({
        email: user.email
    }, config.JWT_SECRET);

    await sendEmail({
        to: email,
        subject: "Welcome to Debatrix",
        text: `Hi ${username}, thank you for registering with Debatrix.`,
        html: `<h1>Hi ${username}</h1>
           <p>Thank you for registering with us!</p>
           <p>To verify your email, please click the following link: <a href="${config.CLIENT_URL}/verify-email?token=${emailVerificationToken}">Verify Email</a></p>`
    })

    res.status(201).json({
        success: true,
        message: "User regsitered successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

export async function verifyEmail(req: Request, res: Response) {
    const { token } = req.query;

    if (typeof token !== "string") {
        return res.status(400).json({
            success: false,
            message: "Invalid token"
        })
    }

    const decoded = jwt.verify(token, config.JWT_SECRET);

    if (typeof decoded === "string" || typeof decoded.email !== "string") {
        return res.status(400).json({
            success: false,
            message: "Invalid token"
        })
    }

    const user = await userModel.findOne({ email: decoded.email });

    if (!user) {
        return res.status(400).json({
            success: false,
            message: "User not found"
        })
    }

    user.emailVerified = true;

    await user.save();

    res.status(200).json({
        success: true,
        message: "Email verified successfully"
    })
}

export async function login(req: Request, res: Response) {
    const { email, password } = req.body;

    const user = await userModel.findOne({ email });

    if (!user) {
        return res.status(400).json({
            success: false,
            message: "User not found"
        })
    }

    const isPasswordMatch = await user.comparePassword(password);

    if (!isPasswordMatch) {
        return res.status(400).json({
            success: false,
            message: "Invalid Password"
        })
    }

    if (!user.emailVerified) {
        return res.status(403).json({
            success: false,
            message: "Please verify your email before logging in"
        })
    }

    const token = jwt.sign({
        userId: user._id.toString(),
        username: user.username,
        email: user.email
    }, config.JWT_SECRET, { expiresIn: "7d" });

    const isProduction = config.NODE_ENV === "production";

    res.cookie("token", token, {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000
    });

    res.status(200).json({
        success: true,
        message: "User logged in successfully",
        user: {
            id: user._id,
            username: user.username,
            email: user.email
        }
    })
}

export async function getMe(req: Request, res: Response) {
    const userId = req.user?.userId;

    const user = await userModel.findById(userId).select("-password");

    if (!user) {
        return res.status(404).json({
            success: false,
            message: "User not found"
        })
    }

    res.status(200).json({
        success: true,
        message: "User details fetched successfully",
        user
    })
}

export async function logout(req: Request, res: Response) {
    const isProduction = config.NODE_ENV === "production";

    res.clearCookie("token", {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax"
    });

    res.status(200).json({
        success: true,
        message: "User logged out successfully"
    })
}