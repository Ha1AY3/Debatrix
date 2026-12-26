import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";
import config from "../config/config.js";


export async function authUser(req: Request, res: Response, next: NextFunction) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Invalid token"
        })
    }

    let decoded = null;

    try {
        decoded = jwt.verify(token, config.JWT_SECRET);

        if (typeof decoded === "string" || typeof decoded.userId !== "string" || typeof decoded.email !== "string" || typeof decoded.username !== "string") {
            return res.status(401).json({
                success: false,
                message: "Invalid token payload"
            });
        }
        req.user = {
            userId: decoded.userId,
            username: decoded.username,
            email: decoded.email
        };

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Invalid token"
        })
    }
}