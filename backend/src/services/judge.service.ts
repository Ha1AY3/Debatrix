import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import { deepseekModel } from "./aiModel.js";
import { OutputParserException } from "@langchain/core/output_parsers";

type DebatePosition = "for" | "against";

type JudgingStyle = | "balanced" | "strict" | "analytical" | "lenient";

interface DebateRoundArguments {
    claude: string;
    chatgpt: string;
}

interface JudgeDebateInput {
    topic: string;

    positions: {
        claude: DebatePosition;
        chatgpt: DebatePosition;
    };

    judgingStyle: JudgingStyle;

    rounds: {
        opening: DebateRoundArguments;
        counterargument: DebateRoundArguments;
        final: DebateRoundArguments;
    };
}

const scoreSchema = z.object({
    clarity: z.number().int().min(1).max(10).describe("Clarity score from 1 to 10"),

    logic: z.number().int().min(1).max(10).describe("Logic score from 1 to 10"),

    counterargumentStrength: z.number().int().min(1).max(10).describe("Counterargument strength score from 1 to 10")
});

const judgeOutputSchema = z.object({
    winner: z.enum(["claude", "chatgpt"]),

    scores: z.object({
        claude: scoreSchema,
        chatgpt: scoreSchema
    }),

    reasoning: z.string().describe("A concise explanation of why the winner won, maximum 50 words")
});

const JUDGING_STYLE_INSTRUCTIONS: Record<JudgingStyle, string> = {

    balanced: `
        Evaluate all three scoring criteria fairly and equally.
        Consider both strengths and weaknesses.
        Maintain a fair balance between reasoning, clarity and rebuttals.
    `,

    strict: `
        Apply demanding evaluation standards.
        Reward strong reasoning and relevant examples.
        Penalize unsupported claims, weak logic and repetitive arguments.
        Do not give high scores merely for confident language.
    `,

    analytical: `
        Focus on logical structure, consistency and depth of reasoning.
        Examine how effectively each debater addresses the opponent.
        Give importance to practical examples and well-supported conclusions.
    `,

    lenient: `
        Recognize reasonable arguments and effective communication.
        Do not excessively penalize minor weaknesses.
        Still distinguish genuinely strong arguments from weak ones.
        Maintain fairness between both debaters.
    `
};

const judgePrompt = ChatPromptTemplate.fromMessages([

    [
        "system",
        `
        You are the independent judge of Debatrix.

        Your responsibility is to evaluate a debate between Claude
        and ChatGPT and declare exactly one winner.

        You did not participate in the debate.
        Evaluate both debaters fairly and independently.

        JUDGING STYLE:
        {judgingStyleInstructions}

        EVALUATION CRITERIA:

        1. CLARITY (1–10)
        Evaluate how clearly and understandably the debater
        communicates their arguments.

        2. LOGIC (1–10)
        Evaluate the quality of reasoning, consistency,
        supporting points and practical examples.

        3. COUNTERARGUMENT STRENGTH (1–10)
        Evaluate how effectively the debater understands,
        challenges and responds to the opponent's arguments.

        SCORING GUIDELINES:

        - 1–3: Weak performance.
        - 4–6: Average or moderately effective performance.
        - 7–8: Strong performance.
        - 9–10: Outstanding performance.

        JUDGING RULES:

        - Evaluate all six arguments, not just the final statements.
        - Consider the opening, counterargument and final rounds.
        - Judge the quality of reasoning, not whether you personally
          agree with the position.
        - Do not favour either debater based on their identity.
        - Reward relevant real-world examples and practical reasoning.
        - Penalize repetition, unsupported claims and irrelevant arguments.
        - Do not reward complicated vocabulary over clear communication.
        - Do not invent evidence or facts that were not presented.

        WINNER SELECTION:

        - Select exactly one winner: claude or chatgpt.
        - There must never be a draw.
        - Compare the overall performance across all three criteria.
        - If total scores are equal, use the quality of reasoning,
          rebuttals and final arguments to select the stronger debater.
        - Do not manipulate scores just to produce a winner.

        WINNER REASONING:

        - Explain why the selected debater won.
        - Use simple, understandable English.
        - Refer to the most important differences in their arguments.
        - Keep the explanation within 50 words.
        - Do not repeat the complete debate.

        OUTPUT RULES:

- Return only the structured result.
- Scores must be integers between 1 and 10.
- Do not calculate total scores. The backend will calculate them.

JSON STRUCTURE:
{{
    "winner": "claude",
    "scores": {{
        "claude": {{
            "clarity": 8,
            "logic": 9,
            "counterargumentStrength": 7
        }},
        "chatgpt": {{
            "clarity": 9,
            "logic": 8,
            "counterargumentStrength": 8
        }}
    }},
    "reasoning": "Explain why the winner performed better."
}}
STRICT REQUIREMENTS:

- The root object must contain exactly three properties:
  winner, scores, reasoning.
- reasoning must be a string at the root level.
- reasoning must never be inside scores.
- scores must contain only claude and chatgpt.
- Each debater must have exactly three scoring criteria.
- Do not add total inside either score object.
- Do not omit any required property.
- Do not return Markdown or code fences.
        `
    ],

    [
        "human",
        `
        DEBATE TOPIC: {topic}

        ASSIGNED POSITIONS:

        Claude: {claudePosition}
        ChatGPT: {chatgptPosition}

        COMPLETE DEBATE:

        ROUND 1 — OPENING STATEMENTS

        CLAUDE: {claudeOpening}

        CHATGPT: {chatgptOpening}


        ROUND 2 — COUNTERARGUMENTS

        CLAUDE: {claudeCounterargument}

        CHATGPT: {chatgptCounterargument}


        ROUND 3 — FINAL STATEMENTS

        CLAUDE: {claudeFinal}

        CHATGPT: {chatgptFinal}


        Evaluate the complete debate and select the winner.
        `
    ]

]);

const structuredJudge = deepseekModel.withStructuredOutput(
    judgeOutputSchema,
    {
        name: "debate_judgment"
    }
);

const judgeChain = judgePrompt.pipe(structuredJudge);

function countWords(text: string): number {
    return text.trim().split(/\s+/).filter(Boolean).length;
}

export async function judgeDebate(input: JudgeDebateInput) {

    if (input.positions.claude === input.positions.chatgpt) {
        throw new Error("Claude and ChatGPT must have opposite debate positions.");
    }

    let result;

    try {
        result = await judgeChain.invoke({
            topic: input.topic,

            claudePosition: input.positions.claude,
            chatgptPosition: input.positions.chatgpt,

            judgingStyleInstructions: JUDGING_STYLE_INSTRUCTIONS[input.judgingStyle],

            claudeOpening: input.rounds.opening.claude,
            chatgptOpening: input.rounds.opening.chatgpt,

            claudeCounterargument: input.rounds.counterargument.claude,
            chatgptCounterargument: input.rounds.counterargument.chatgpt,

            claudeFinal: input.rounds.final.claude,
            chatgptFinal: input.rounds.final.chatgpt
        });

    } catch (error) {
        console.error("Judge generation failed:", error);

        throw new Error("The judge could not generate a valid verdict.");
    }

    const claudeTotal =
        result.scores.claude.clarity +
        result.scores.claude.logic +
        result.scores.claude.counterargumentStrength;

    const chatgptTotal =
        result.scores.chatgpt.clarity +
        result.scores.chatgpt.logic +
        result.scores.chatgpt.counterargumentStrength;

    return {
        winner: result.winner,

        scores: {
            claude: {
                ...result.scores.claude,
                total: claudeTotal
            },

            chatgpt: {
                ...result.scores.chatgpt,
                total: chatgptTotal
            }
        },

        reasoning: result.reasoning.trim()
    };
}
