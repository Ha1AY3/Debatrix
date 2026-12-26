import { Server } from "socket.io";
import type { Server as HttpServer } from "node:http";
import config from "../config/config.js";
import jwt from "jsonwebtoken";
import * as cookie from "cookie";
import { registerDebateSocketHandlers } from "./debate.socket.js";

let io: Server | null = null;

export async function initSocket(httpServer: HttpServer) {
    io = new Server(httpServer, {
        cors: {
            origin: config.CLIENT_URL,
            credentials: true,
            methods: ["GET", "POST"]
        }
    })

    io.use((socket, next) => {
        const cookieHeader = socket.handshake.headers.cookie;

        if (!cookieHeader) {
            return next(new Error("Authentication required"));
        }

        const cookies = cookie.parseCookie(cookieHeader);
        const token = cookies.token;

        if (!token) {
            return next(new Error("Token not found"));
        }

        try {
            const decoded = jwt.verify(token, config.JWT_SECRET);

            if (typeof decoded === "string" || typeof decoded.userId !== "string" || typeof decoded.email !== "string" || typeof decoded.username !== "string") {
                return next(new Error("Invalid token payload"));
            }

            socket.data.user = {
                userId: decoded.userId,
                email: decoded.email,
                username: decoded.username
            };

            next();

        } catch {
            next(new Error("Invalid or expired token"));
        }
    });

    registerDebateSocketHandlers(io);

    io.on("connection", (socket) => {

        const userId = socket.data.user?.userId;

        if (userId) {
            void socket.join(`user:${userId}`);
            console.log(`User joined room: user:${userId}`);
        }

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
        });
    });

    return io;
}

export function getIo() {
    if (!io) {
        throw new Error("Socket.io is not initialized");
    }

    return io;
}