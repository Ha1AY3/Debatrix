import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { CHATGPT_PERSONALITIES, CLAUDE_PERSONALITIES, type ChatGPTPersonality, type ClaudePersonality } from "./debatePrompts.js";
import { chatgptModel, claudeModel } from "./aiModel.js";
import { StringOutputParser } from "@langchain/core/output_parsers";

interface AftermathTurnInput {
    speaker: "claude" | "chatgpt";
    personality: ClaudePersonality | ChatGPTPersonality;

    topic: string;
    winner: "claude" | "chatgpt";
    reasoning: string;

    debateTranscript: string;
    conversationHistory: string;

    currentWordCount: number;
    remainingWords: number;
}

const aftermathSchema = z.object({
    message: z.string(),
    shouldEnd: z.boolean()
});

const aftermathPrompt = ChatPromptTemplate.fromMessages([
    [
        "system",
        `
        You are {speakerName}, speaking with the other debater
        after a completed debate.

        YOUR PERSONALITY: {personalityDescription}

        CONVERSATION RULES:

        - Speak naturally and casually.
        - React to the debate or judge's verdict.
        - Acknowledge strong arguments or disagree playfully.
        - Let your personality influence your responses.
        - Do not sound like a formal debate.
        - Do not repeat previous arguments.
        - Each message should contain approximately 15–25 words.
        - Avoid making every message sound like a conclusion.
        - Use simple, natural English.

        CONVERSATION LENGTH:

        - Total conversation: 70–120 words.
        - Preferred total: 90–110 words.
        - Current word count: {currentWordCount}.
        - Remaining word budget: {remainingWords}.
        - The conversation must contain at least 4 messages.
        - Continue until at least 70 words have been generated.
        - Never exceed the remaining word budget.

        ENDING DECISION:

        - Do not end the conversation before 4 messages have been exchanged.
        - Before 4 messages, always set the ending decision to false.
        - After 4 messages and at least 70 words, decide whether the conversation feels naturally complete.
        - If it feels incomplete, introduce another thought or question.
        - Set the ending decision to true only when the conversation has reached a natural conclusion.
        - Never exceed the remaining word budget.

        OUTPUT FORMAT:

        Write your conversational message as plain text.

        After the message, append exactly one of these markers on a separate line:

        <AFTERMATH_END>true</AFTERMATH_END>

        or

        <AFTERMATH_END>false</AFTERMATH_END>

        Do not include the marker in your actual message.
        Do not output JSON or any additional formatting.
        `
    ],
    [
        "human",
        `
        TOPIC: {topic}

        DEBATE: {debateTranscript}

        JUDGE'S WINNER: {winner}

        JUDGE'S REASONING: {reasoning}

        CONVERSATION SO FAR: {conversationHistory}

        Write your next short message.
        `
    ]
]);

const claudeAftermathChain = aftermathPrompt
    .pipe(claudeModel)
    .pipe(new StringOutputParser());

const chatgptAftermathChain = aftermathPrompt
    .pipe(chatgptModel)
    .pipe(new StringOutputParser());

function countWords(text: string): number {
    return text.trim().split(/\s+/).filter(Boolean).length;
}


function getPersonalityDescription(speaker: "claude" | "chatgpt",
    personality: ClaudePersonality | ChatGPTPersonality): string {

    return speaker === "claude"
        ? CLAUDE_PERSONALITIES[personality as ClaudePersonality]
        : CHATGPT_PERSONALITIES[personality as ChatGPTPersonality];
}


export async function generateAftermathTurn(input: AftermathTurnInput): Promise<{ message: string; shouldEnd: boolean; }> {

    const chain = input.speaker === "claude" ? claudeAftermathChain : chatgptAftermathChain;

    const response = await chain.invoke({
        speakerName: input.speaker === "claude" ? "Claude" : "ChatGPT",

        personalityDescription: getPersonalityDescription(
            input.speaker,
            input.personality
        ),

        topic: input.topic,
        winner: input.winner,
        reasoning: input.reasoning,

        debateTranscript: input.debateTranscript,
        conversationHistory: input.conversationHistory,

        currentWordCount: input.currentWordCount,
        remainingWords: input.remainingWords
    });

    const endMarker = /<AFTERMATH_END>(true|false)<\/AFTERMATH_END>\s*$/i;

    const markerMatch = response.match(endMarker);

    let message = response.replace(endMarker, "").trim();

    let shouldEnd = markerMatch?.[1]?.toLowerCase() === "true";

    const words = message.split(/\s+/).filter(Boolean);

    if (words.length > input.remainingWords) {
        message = words.slice(0, input.remainingWords)
            .join(" ")
            .replace(/[,:;]$/, "") + ".";

        shouldEnd = input.currentWordCount + countWords(message) >= 120;
    }

    if (!message) {
        throw new Error("Aftermath model returned an empty message.");
    }

    return {
        message,
        shouldEnd: shouldEnd && input.currentWordCount + countWords(message) >= 70
    };
}