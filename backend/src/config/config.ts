import {config as dotenvConfig} from "dotenv";

dotenvConfig();

type CONFIG = {
    readonly PORT: number,
    readonly CLIENT_URL: string,
    readonly NODE_ENV: string,
    readonly MONGO_URI: string,
    readonly BREVO_API_KEY: string,
    readonly GMAIL_USER: string,
    readonly JWT_SECRET: string,
    readonly DEEPSEEK_API_KEY: string,
    readonly ANTHROPIC_API_KEY: string,
    readonly OPENAI_API_KEY: string,
}

const config:CONFIG = {
    PORT: Number(process.env.PORT) || 3000,
    CLIENT_URL: process.env.CLIENT_URL || "http://localhost:5173",
    NODE_ENV: process.env.NODE_ENV || "development",
    MONGO_URI: process.env.MONGO_URI || "",
    BREVO_API_KEY: process.env.BREVO_API_KEY || "",
    GMAIL_USER: process.env.GMAIL_USER || "",
    JWT_SECRET: process.env.JWT_SECRET || "",
    DEEPSEEK_API_KEY: process.env.DEEPSEEK_API_KEY || "",
    ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY || "",
    OPENAI_API_KEY: process.env.OPENAI_API_KEY || ""
}

export default config;