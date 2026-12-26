import express from "express";
import authRouter from "./routes/auth.routes.js";
import cookieParser from "cookie-parser";
import cors from "cors";
import config from "./config/config.js";
import matchRouter from "./routes/match.routes.js";

const app = express();

app.use(express.json());
app.use(cookieParser());
app.use(cors({
    origin: config.CLIENT_URL,
    credentials: true
}))

app.use("/api/auth", authRouter);
app.use("/api/match", matchRouter);

export default app;