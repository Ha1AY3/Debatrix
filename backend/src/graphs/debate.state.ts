import { Annotation } from "@langchain/langgraph";
import type { judgeDebate } from "../services/judge.service.js";
import type { ChatGPTPersonality, ClaudePersonality } from "../services/debatePrompts.js";

export type DebatePosition = "for" | "against";

export type JudgingStyle = | "balanced" | "strict" | "analytical" | "lenient";

export interface AftermathMessage {
    speaker: "claude" | "chatgpt";
    content: string;
    sequence: number;
}

export type JudgeResult = Awaited<
    ReturnType<typeof judgeDebate>
>;

export const DebateState = Annotation.Root({

    matchId: Annotation<string>(),
    topic: Annotation<string>(),

    positions: Annotation<{
        claude: DebatePosition;
        chatgpt: DebatePosition;
    }>(),

    personalities: Annotation<{
        claude: ClaudePersonality;
        chatgpt: ChatGPTPersonality;
    }>(),

    judgingStyle: Annotation<JudgingStyle>(),

    claudeOpening: Annotation<string>({
        value: (_, update) => update,
        default: () => ""
    }),

    chatgptOpening: Annotation<string>({
        value: (_, update) => update,
        default: () => ""
    }),

    claudeCounter: Annotation<string>({
        value: (_, update) => update,
        default: () => ""
    }),

    chatgptCounter: Annotation<string>({
        value: (_, update) => update,
        default: () => ""
    }),

    claudeFinal: Annotation<string>({
        value: (_, update) => update,
        default: () => ""
    }),

    chatgptFinal: Annotation<string>({
        value: (_, update) => update,
        default: () => ""
    }),

    verdict: Annotation<JudgeResult | null>({
        value: (_, update) => update,
        default: () => null
    }),

    aftermath: Annotation<AftermathMessage[]>({
        value: (previous, incoming) => previous.concat(incoming),
        default: () => []
    }),

    aftermathWordCount: Annotation<number>({
        value: (_, update) => update,
        default: () => 0
    }),

    aftermathTurnCount: Annotation<number>({
        value: (_, update) => update,
        default: () => 0
    }),

    nextSpeaker: Annotation<"claude" | "chatgpt">({
        value: (_, update) => update,
        default: () => "claude"
    }),

    aftermathShouldEnd: Annotation<boolean>({
        value: (_, update) => update,
        default: () => false
    })
});

export type DebateStateType = typeof DebateState.State;
