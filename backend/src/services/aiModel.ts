import { ChatOpenAI } from "@langchain/openai";
import config from "../config/config.js";
import { ChatAnthropic } from "@langchain/anthropic";
import { ChatDeepSeek } from "@langchain/deepseek";

export const chatgptModel = new ChatOpenAI({
    model: "gpt-6-luna",
    apiKey: config.OPENAI_API_KEY
})

export const claudeModel = new ChatAnthropic({
    model: "claude-haiku-5-5",
    apiKey: config.ANTHROPIC_API_KEY
})

export const deepseekModel = new ChatDeepSeek({
    model: "deepseek-flash",
    apiKey: config.DEEPSEEK_API_KEY
})