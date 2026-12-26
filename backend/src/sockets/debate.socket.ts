import type { Server, Socket } from "socket.io";
import matchModel from "../models/matches.model.js";
import { runDebateGraph } from "../graphs/debate.runner.js";

type AuthenticatedUser = {
    userId: string;
};

type DebateSocket = Socket & {
    data: {
        user?: AuthenticatedUser;
    };
};

type StartAck = (response: {
    success: boolean;
    message: string;
    matchId?: string;
}) => void;


export function registerDebateSocketHandlers(io: Server) {

    io.on("connection", (rawSocket) => {

        const socket = rawSocket as DebateSocket;

        socket.on("debate:start", (payload: { matchId?: string }, ack?: StartAck) => {

            void (async () => {

                const userId = socket.data.user?.userId;

                if (!userId) {
                    ack?.({
                        success: false,
                        message: "Authentication required."
                    });
                    return;
                }

                if (typeof payload?.matchId !== "string" || !payload.matchId.trim()) {
                    ack?.({
                        success: false,
                        message: "Invalid match ID."
                    });
                    return;
                }

                const match = await matchModel.findOne({
                    _id: payload.matchId,
                    userId
                });

                if (!match) {
                    ack?.({
                        success: false,
                        message: "Match not found."
                    });
                    return;
                }

                if (match.status !== "created") {
                    ack?.({
                        success: false,
                        message: "This match has already been started."
                    });
                    return;
                }

                if (match.positions.claude === match.positions.chatgpt) {
                    ack?.({
                        success: false,
                        message: "Debaters must have opposite positions."
                    });
                    return;
                }

                const room = `match:${match._id.toString()}`;

                await socket.join(room);

                const claimedMatch = await matchModel.findOneAndUpdate(
                    {
                        _id: match._id,
                        userId,
                        status: "created"
                    },
                    {
                        $set: {
                            status: "running",
                            currentPhase: "opening"
                        }
                    },
                    {
                        new: true
                    }
                );

                if (!claimedMatch) {
                    ack?.({
                        success: false,
                        message: "This match has already been started."
                    });
                    return;
                }

                ack?.({
                    success: true,
                    message: "Debate started.",
                    matchId: match._id.toString()
                });

                try {

                    const finalState = await runDebateGraph({

                        matchId: match._id.toString(),

                        topic: match.topic,

                        positions: match.positions,

                        personalities: {
                            claude: match.personalities.claude,
                            chatgpt: match.personalities.chatgpt
                        },

                        judgingStyle:
                            match.personalities.judgingStyle

                    }, (event, data) => {

                        io.to(room).emit(event, data);

                    });

                    match.rounds = [
                        {
                            roundNumber: 1,
                            claude: {
                                content: finalState.claudeOpening
                            },
                            chatgpt: {
                                content: finalState.chatgptOpening
                            }
                        },
                        {
                            roundNumber: 2,
                            claude: {
                                content: finalState.claudeCounter
                            },
                            chatgpt: {
                                content: finalState.chatgptCounter
                            }
                        },
                        {
                            roundNumber: 3,
                            claude: {
                                content: finalState.claudeFinal
                            },
                            chatgpt: {
                                content: finalState.chatgptFinal
                            }
                        }
                    ];

                    if (!finalState.verdict) {
                        throw new Error("Debate verdict is missing.");
                    }

                    match.verdict = finalState.verdict;
                    match.aftermath = finalState.aftermath;

                    match.status = "completed";
                    match.currentPhase = "completed";

                    await match.save();

                    io.to(room).emit("match:completed", {
                        matchId: match._id.toString(),
                        verdict: finalState.verdict,
                        aftermath: finalState.aftermath
                    });

                } catch (error) {

                    console.error("Debate execution failed:", error);

                    match.status = "failed";
                    await match.save();

                    io.to(room).emit("match:failed", {
                        matchId: match._id.toString(),
                        message: error instanceof Error
                            ? error.message
                            : "Debate execution failed."
                    });
                }

            })().catch(async error => {

                console.error("Debate start handler failed:", error);

                const userId = socket.data.user?.userId;

                if (userId && typeof payload?.matchId === "string") {
                    try {
                        await matchModel.updateOne(
                            {
                                _id: payload.matchId,
                                userId,
                                status: "running"
                            },
                            {
                                $set: {
                                    status: "failed"
                                }
                            }
                        );
                    } catch (dbError) {
                        console.error("Failed to update match status:", dbError);
                    }
                }

                ack?.({
                    success: false,
                    message: "Unable to start the debate."
                });

            });
        }
        );
    });
}
