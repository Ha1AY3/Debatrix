import { ChatPromptTemplate } from "@langchain/core/prompts";
import { deepseekModel } from "./aiModel.js";
import { StringOutputParser } from "@langchain/core/output_parsers";

const topicPrompt = ChatPromptTemplate.fromMessages([
    [
        "system",
        `
        You generate interesting debate topics for Debatrix.

        RULES:
        - Generate exactly ONE debate topic.
        - The topic must have two reasonable opposing positions.
        - Choose thought-provoking, engaging and relevant subjects.
        - Topics can cover technology, society, education, science, business, ethics, environment and everyday life.
        - Avoid topics that are too broad or vague.
        - Avoid repeating common generic questions.
        - Phrase the topic as a clear debate question.
        - Keep it concise, preferably under 20 words.
        - Return only the topic.
        - Do not include numbering, explanations or quotation marks.
        `
    ],
    [
        "human",
        "Generate one fresh and interesting debate topic."
    ]
]);

const topicChain = topicPrompt
    .pipe(deepseekModel)
    .pipe(new StringOutputParser());

export async function generateDebateTopic(): Promise<string> {
    const response = await topicChain.invoke({});

    const topic = response.trim().replace(/^["']|["']$/g, "");

    if (!topic) {
        throw new Error("AI returned an empty debate topic.");
    }

    return topic;
}
