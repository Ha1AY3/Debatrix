import { debateGraph } from "./debate.graph.js";
import type { DebateStateType } from "./debate.state.js";

export type DebateGraphInput = Pick<DebateStateType,
    "matchId" | "topic" | "positions" |
    "personalities" | "judgingStyle"
>;

export type DebateEmitter = (
    event: string,
    payload: Record<string, unknown>
) => void;

const ARGUMENT_NODES = {
    generateClaudeOpening: {
        speaker: "claude",
        round: "opening",
        stateKey: "claudeOpening"
    },
    generateChatgptOpening: {
        speaker: "chatgpt",
        round: "opening",
        stateKey: "chatgptOpening"
    },
    generateClaudeCounter: {
        speaker: "claude",
        round: "counterargument",
        stateKey: "claudeCounter"
    },
    generateChatgptCounter: {
        speaker: "chatgpt",
        round: "counterargument",
        stateKey: "chatgptCounter"
    },
    generateClaudeFinal: {
        speaker: "claude",
        round: "final",
        stateKey: "claudeFinal"
    },
    generateChatgptFinal: {
        speaker: "chatgpt",
        round: "final",
        stateKey: "chatgptFinal"
    }
} as const;

function extractText(content: unknown): string {
    if (typeof content === "string") {
        return content;
    }

    if (Array.isArray(content)) {
        return content
            .map(block => {
                if (typeof block === "object" && block !== null && "text" in block && typeof block.text === "string") {
                    return block.text;
                }

                return "";
            })
            .join("");
    }

    return "";
}


export async function runDebateGraph(input: DebateGraphInput, emit: DebateEmitter): Promise<DebateStateType> {

    const startedNodes = new Set<string>();
    const startedRounds = new Set<string>();
    const completedNodes = new Set<string>();

    const completedRounds = {
        opening: new Set<string>(),
        counterargument: new Set<string>(),
        final: new Set<string>()
    };

    let finalState: DebateStateType | undefined;
    let aftermathPendingText = "";
    let aftermathMarkerSeen = false;

    let aftermathSpeaker: "claude" | "chatgpt" = "claude";

    const AFTERMATH_MARKER = "<AFTERMATH_END>";

    emit("debate:started", {
        matchId: input.matchId,
        topic: input.topic
    });

    try {
        const stream = await debateGraph.stream(input, {
            streamMode: ["messages", "updates", "values"]
        });

        for await (const [mode, chunk] of stream as AsyncIterable<[string, unknown]>) {


            if (mode === "messages") {

                const [messageChunk, metadata] = chunk as [
                    { content: unknown },
                    Record<string, unknown>
                ];

                const nodeName = String(metadata.langgraph_node ?? "");

                if (nodeName === "generateAftermath") {

                    const token = extractText(messageChunk.content);

                    if (!token || aftermathMarkerSeen) {
                        continue;
                    }

                    aftermathPendingText += token;

                    const markerIndex = aftermathPendingText.indexOf(AFTERMATH_MARKER);

                    if (markerIndex !== -1) {
                        const visibleText = aftermathPendingText.slice(0, markerIndex);

                        if (visibleText) {
                            emit("aftermath:chunk", {
                                matchId: input.matchId,
                                speaker: aftermathSpeaker,
                                token: visibleText
                            });
                        }
                        aftermathPendingText = "";
                        aftermathMarkerSeen = true;

                    } else {
                        const holdLength = AFTERMATH_MARKER.length - 1;

                        const safeLength = aftermathPendingText.length - holdLength;

                        if (safeLength > 0) {

                            const visibleText = aftermathPendingText.slice(0, safeLength);

                            emit("aftermath:chunk", {
                                matchId: input.matchId,
                                speaker: aftermathSpeaker,
                                token: visibleText
                            });

                            aftermathPendingText = aftermathPendingText.slice(safeLength);
                        }
                    }

                    continue;
                }

                const nodeInfo = ARGUMENT_NODES[nodeName as keyof typeof ARGUMENT_NODES];

                if (!nodeInfo) {
                    continue;
                }

                const token = extractText(messageChunk.content);

                if (!token) {
                    continue;
                }

                if (!startedNodes.has(nodeName)) {

                    startedNodes.add(nodeName);

                    emit("debate:argument:started", {
                        matchId: input.matchId,
                        speaker: nodeInfo.speaker,
                        round: nodeInfo.round
                    });

                    const roundName = nodeInfo.round;

                    if (!startedRounds.has(roundName)) {
                        startedRounds.add(roundName);

                        emit("debate:round:started", {
                            matchId: input.matchId,
                            round: roundName
                        });
                    }
                }

                emit("debate:argument:chunk", {
                    matchId: input.matchId,
                    speaker: nodeInfo.speaker,
                    round: nodeInfo.round,
                    token
                });
            }

            if (mode === "updates") {

                const updates = chunk as Record<string, Record<string, unknown>>;

                for (const [nodeName, update] of Object.entries(updates)) {

                    const nodeInfo = ARGUMENT_NODES[nodeName as keyof typeof ARGUMENT_NODES];

                    if (nodeInfo && !completedNodes.has(nodeName)) {

                        completedNodes.add(nodeName);

                        const content = update[nodeInfo.stateKey];

                        emit("debate:argument:completed", {
                            matchId: input.matchId,
                            speaker: nodeInfo.speaker,
                            round: nodeInfo.round,
                            content
                        });

                        const round = nodeInfo.round as
                            keyof typeof completedRounds;

                        completedRounds[round].add(nodeName);

                        if (completedRounds[round].size === 2) {
                            emit("debate:round:completed", {
                                matchId: input.matchId,
                                round
                            });

                            if (round === "final") {
                                emit("judge:started", {
                                    matchId: input.matchId
                                });
                            }
                        }
                    }

                    if (nodeName === "judge" && update.verdict) {
                        emit("judge:verdict", {
                            matchId: input.matchId,
                            verdict: update.verdict
                        });

                        emit("aftermath:started", {
                            matchId: input.matchId
                        });
                    }

                    if (nodeName === "generateAftermath" && Array.isArray(update.aftermath)) {


                        if (aftermathPendingText) {

                            emit("aftermath:chunk", {
                                matchId: input.matchId,
                                speaker: aftermathSpeaker,
                                token: aftermathPendingText
                            });

                            aftermathPendingText = "";
                        }

                        aftermathMarkerSeen = false;

                        for (const message of update.aftermath) {

                            emit("aftermath:message", {
                                matchId: input.matchId,
                                message
                            });

                            aftermathSpeaker = message.speaker === "claude" ? "chatgpt" : "claude";
                        }

                        aftermathPendingText = "";
                        aftermathMarkerSeen = false;
                    }

                }
            }
            if (mode === "values") {
                finalState = chunk as DebateStateType;
            }
        }

        if (!finalState) {
            throw new Error("Debate graph returned no final state.");
        }

        emit("debate:completed", {
            matchId: input.matchId
        });

        return finalState;

    } catch (error) {

        emit("debate:error", {
            matchId: input.matchId,
            message: error instanceof Error ? error.message : "An unexpected debate error occurred."
        });

        throw error;
    }
}
