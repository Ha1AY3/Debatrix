import { aftermathGraph } from "./debate.graph.js";
import type { DebateStateType } from "./debate.state.js";

export type AftermathEmitter = (
    event: string,
    payload: Record<string, unknown>
) => void;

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
            }).join("");
    }

    return "";
}

export async function runAftermathGraph(input: DebateStateType, emit: AftermathEmitter): Promise<DebateStateType> {

    let finalState: DebateStateType | undefined;

    let pendingText = "";
    let markerSeen = false;

    let currentSpeaker = input.nextSpeaker;

    const AFTERMATH_MARKER = "<AFTERMATH_END>";

    emit("aftermath:started", {
        matchId: input.matchId
    });

    try {
        const stream = await aftermathGraph.stream(input, {
            streamMode: ["messages", "updates", "values"]
        });

        for await (const [mode, chunk] of stream as AsyncIterable<[string, unknown]>) {

            if (mode === "messages") {

                const [messageChunk, metadata] = chunk as [
                    { content: unknown },
                    Record<string, unknown>
                ];

                const nodeName = String(metadata.langgraph_node ?? "");

                if (nodeName !== "generateAftermath") {
                    continue;
                }

                const token = extractText(messageChunk.content);

                if (!token || markerSeen) {
                    continue;
                }

                pendingText += token;

                const markerIndex = pendingText.indexOf(AFTERMATH_MARKER);

                if (markerIndex !== -1) {

                    const visibleText = pendingText.slice(0, markerIndex);

                    if (visibleText) {
                        emit("aftermath:chunk", {
                            matchId: input.matchId,
                            speaker: currentSpeaker,
                            token: visibleText
                        });
                    }

                    pendingText = "";
                    markerSeen = true;

                } else {

                    const holdLength = AFTERMATH_MARKER.length - 1;
                    const safeLength = pendingText.length - holdLength;

                    if (safeLength > 0) {

                        const visibleText = pendingText.slice(0, safeLength);

                        emit("aftermath:chunk", {
                            matchId: input.matchId,
                            speaker: currentSpeaker,
                            token: visibleText
                        });

                        pendingText = pendingText.slice(safeLength);
                    }
                }
            }

            if (mode === "updates") {

                const updates = chunk as Record<string, Record<string, unknown>>;

                for (const [nodeName, update] of Object.entries(updates)) {

                    if (nodeName === "generateAftermath" && Array.isArray(update.aftermath)) {

                        if (pendingText && !markerSeen) {
                            emit("aftermath:chunk", {
                                matchId: input.matchId,
                                speaker: currentSpeaker,
                                token: pendingText
                            });
                        }

                        pendingText = "";
                        markerSeen = false;

                        for (const message of update.aftermath as DebateStateType["aftermath"]) {

                            emit("aftermath:message", {
                                matchId: input.matchId,
                                message
                            });

                            currentSpeaker = message.speaker === "claude" ? "chatgpt" : "claude";
                        }
                    }
                }
            }

            if (mode === "values") {
                finalState = chunk as DebateStateType;
            }
        }

        if (!finalState) {
            throw new Error("Aftermath graph returned no final state.");
        }

        emit("aftermath:completed", {
            matchId: input.matchId,
            aftermath: finalState.aftermath
        });

        return finalState;

    } catch (error) {

        emit("aftermath:error", {
            matchId: input.matchId,
            message: error instanceof Error ? error.message : "An unexpected aftermath error occurred."
        });

        throw error;
    }
}