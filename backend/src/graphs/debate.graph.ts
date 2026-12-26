import {StateGraph, START, END} from "@langchain/langgraph";
import { DebateState, type DebateStateType} from "./debate.state.js";
import { generateClaudeArgument, generateChatGPTArgument} from "../services/debatePrompts.js";
import { judgeDebate } from "../services/judge.service.js";
import { generateAftermathTurn } from "../services/afterMath.service.js";

function countWords(text: string): number {
    return text.trim().split(/\s+/).filter(Boolean).length;
}

function getOpeningHistory(state: DebateStateType): string {
    return `
        CLAUDE OPENING: ${state.claudeOpening}

        CHATGPT OPENING: ${state.chatgptOpening}
    `;
}

function getCompleteHistory(state: DebateStateType): string {
    return `
        ${getOpeningHistory(state)}

        CLAUDE COUNTERARGUMENT: ${state.claudeCounter}

        CHATGPT COUNTERARGUMENT: ${state.chatgptCounter}
    `;
}

function getDebateTranscript(state: DebateStateType): string {
    return `
        ${getCompleteHistory(state)}

        CLAUDE FINAL: ${state.claudeFinal}

        CHATGPT FINAL: ${state.chatgptFinal}
    `;
}

function getConversationHistory(state: DebateStateType): string {
    return state.aftermath.map(message =>
        `${message.speaker.toUpperCase()}: ${message.content}`
    ).join("\n\n");
}

async function claudeOpeningNode(state: DebateStateType) {

    const argument = await generateClaudeArgument({
        topic: state.topic,
        position: state.positions.claude,
        personality: state.personalities.claude,
        round: "opening"
    });

    return {
        claudeOpening: argument
    };
}


async function chatgptOpeningNode(state: DebateStateType) {

    const argument = await generateChatGPTArgument({
        topic: state.topic,
        position: state.positions.chatgpt,
        personality: state.personalities.chatgpt,
        round: "opening"
    });

    return {
        chatgptOpening: argument
    };
}

async function claudeCounterNode(state: DebateStateType) {

    const argument = await generateClaudeArgument({
        topic: state.topic,
        position: state.positions.claude,
        personality: state.personalities.claude,
        round: "counterargument",
        opponentArgument: state.chatgptOpening,
        debateHistory: getOpeningHistory(state)
    });

    return {
        claudeCounter: argument
    };
}


async function chatgptCounterNode(state: DebateStateType) {

    const argument = await generateChatGPTArgument({
        topic: state.topic,
        position: state.positions.chatgpt,
        personality: state.personalities.chatgpt,
        round: "counterargument",
        opponentArgument: state.claudeOpening,
        debateHistory: getOpeningHistory(state)
    });

    return {
        chatgptCounter: argument
    };
}

async function claudeFinalNode(state: DebateStateType) {

    const argument = await generateClaudeArgument({
        topic: state.topic,
        position: state.positions.claude,
        personality: state.personalities.claude,
        round: "final",
        opponentArgument: state.chatgptCounter,
        debateHistory: getCompleteHistory(state)
    });

    return {
        claudeFinal: argument
    };
}


async function chatgptFinalNode(state: DebateStateType) {

    const argument = await generateChatGPTArgument({
        topic: state.topic,
        position: state.positions.chatgpt,
        personality: state.personalities.chatgpt,
        round: "final",
        opponentArgument: state.claudeCounter,
        debateHistory: getCompleteHistory(state)
    });

    return {
        chatgptFinal: argument
    };
}

async function judgeNode(state: DebateStateType) {

    const verdict = await judgeDebate({

        topic: state.topic,

        positions: state.positions,

        judgingStyle: state.judgingStyle,

        rounds: {
            opening: {
                claude: state.claudeOpening,
                chatgpt: state.chatgptOpening
            },

            counterargument: {
                claude: state.claudeCounter,
                chatgpt: state.chatgptCounter
            },

            final: {
                claude: state.claudeFinal,
                chatgpt: state.chatgptFinal
            }
        }
    });

    return {
        verdict
    };
}

async function aftermathNode(state: DebateStateType) {

    if (!state.verdict) {
        throw new Error("The debate verdict is missing.");
    }

    const speaker = state.nextSpeaker;

    const personality = speaker === "claude" ? state.personalities.claude : state.personalities.chatgpt;

    const remainingWords = 120 - state.aftermathWordCount;

    const response = await generateAftermathTurn({

        speaker,

        personality,

        topic: state.topic,

        winner: state.verdict.winner,

        reasoning: state.verdict.reasoning,

        debateTranscript: getDebateTranscript(state),

        conversationHistory: getConversationHistory(state),

        currentWordCount: state.aftermathWordCount,

        remainingWords
    });

    const message = {
        speaker,
        content: response.message,
        sequence: state.aftermathTurnCount + 1
    };

    return {
        aftermath: [message],

        aftermathWordCount: state.aftermathWordCount + countWords(message.content),

        aftermathTurnCount: state.aftermathTurnCount + 1,

        nextSpeaker: speaker === "claude" ? "chatgpt" : "claude",

        aftermathShouldEnd: response.shouldEnd
    };
}
function shouldContinueAftermath(state: DebateStateType) {

    if (state.aftermathWordCount >= 120) {
        return "finish";
    }

    if (state.aftermathTurnCount < 4) {
        return "continue";
    }

    if (state.aftermathWordCount >= 70 && state.aftermathShouldEnd) {
        return "finish";
    }

    return "continue";
}

const workflow = new StateGraph(DebateState)

    .addNode("generateClaudeOpening", claudeOpeningNode)
    .addNode("generateChatgptOpening", chatgptOpeningNode)

    .addNode("generateClaudeCounter", claudeCounterNode)
    .addNode("generateChatgptCounter", chatgptCounterNode)

    .addNode("generateClaudeFinal", claudeFinalNode)
    .addNode("generateChatgptFinal", chatgptFinalNode)

    .addNode("judge", judgeNode)

    .addEdge(START, "generateClaudeOpening")
    .addEdge(START, "generateChatgptOpening")

    .addEdge(["generateClaudeOpening", "generateChatgptOpening"], "generateClaudeCounter")

    .addEdge(["generateClaudeOpening", "generateChatgptOpening"], "generateChatgptCounter")

    .addEdge(["generateClaudeCounter", "generateChatgptCounter"], "generateClaudeFinal")

    .addEdge(["generateClaudeCounter", "generateChatgptCounter"], "generateChatgptFinal")

    .addEdge(["generateClaudeFinal", "generateChatgptFinal"], "judge")

    .addEdge("judge", END)

export const debateGraph = workflow.compile();

const aftermathWorkflow = new StateGraph(
    DebateState,
    {
        nodes: ["generateAftermath"]
    }
)
    .addNode("generateAftermath", aftermathNode)
    .addEdge(START, "generateAftermath")
    .addConditionalEdges(
        "generateAftermath",
        shouldContinueAftermath,
        {
            continue: "generateAftermath",
            finish: END
        }
    );

export const aftermathGraph = aftermathWorkflow.compile();
