import type { Request, Response } from "express";
import mongoose from "mongoose";
import matchModel from "../models/matches.model.js";
import { getIo } from "../sockets/server.socket.js";
import { runDebateGraph } from "../graphs/debate.runner.js";
import { generateDebateTopic } from "../services/topic.service.js";
import type { DebateStateType } from "../graphs/debate.state.js";
import { runAftermathGraph } from "../graphs/aftermath.runner.js";


export const createMatch = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const { topic, positions, personalities } = req.body;

        if (typeof topic !== "string" || !topic.trim()) {
            return res.status(400).json({
                success: false,
                message: "Please provide a debate topic."
            });
        }

        if (!positions ||
            !["for", "against"].includes(positions.claude) ||
            !["for", "against"].includes(positions.chatgpt)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid debate positions."
            });
        }

        if (positions.claude === positions.chatgpt) {
            return res.status(400).json({
                success: false,
                message: "Debaters must have opposite positions."
            });
        }

        const validClaudePersonalities = [
            "kind", "philosophical", "academic", "proud"
        ];

        const validChatgptPersonalities = [
            "aggressive", "entrepreneur", "humble", "socratic"
        ];

        const validJudgingStyles = [
            "balanced", "strict", "analytical", "lenient"
        ];

        if (!personalities ||
            !validClaudePersonalities.includes(personalities.claude) ||
            !validChatgptPersonalities.includes(personalities.chatgpt) ||
            !validJudgingStyles.includes(personalities.judgingStyle)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid personality or judging style."
            });
        }

        const io = getIo();

        const match = await matchModel.create({
            userId,
            topic: topic.trim(),
            positions,
            personalities,
            status: "created",
            currentPhase: "opening"
        });

        const matchId = match._id.toString();
        const room = `user:${userId}`;

        void (async () => {
            try {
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
                    { returnDocument: "after" }
                );

                if (!claimedMatch) {
                    throw new Error("Unable to start this match.");
                }

                const finalState = await runDebateGraph(
                    {
                        matchId,
                        topic: match.topic,
                        positions: match.positions,
                        personalities: {
                            claude: match.personalities.claude,
                            chatgpt: match.personalities.chatgpt
                        },
                        judgingStyle: match.personalities.judgingStyle
                    },
                    (event, data) => {
                        io.to(room).emit(event, data);
                    }
                );

                if (!finalState.verdict) {
                    throw new Error("Debate verdict is missing.");
                }
                const completedMatch = await matchModel.findOneAndUpdate(
                    {
                        _id: match._id,
                        userId,
                        status: "running"
                    },
                    {
                        $set: {
                            rounds: [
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
                            ],
                            verdict: finalState.verdict,
                            status: "completed",
                            currentPhase: "completed"
                        }
                    },
                    { returnDocument: "after" }
                );

                if (!completedMatch) {
                    throw new Error("Unable to save completed debate.");
                }

                io.to(room).emit("match:completed", {
                    matchId,
                    verdict: finalState.verdict,
                });

            } catch (error) {
                console.error("Debate execution failed:", error);

                try {
                    await matchModel.updateOne(
                        {
                            _id: match._id,
                            userId,
                            status: "running"
                        },
                        {
                            $set: { status: "failed" }
                        }
                    );
                } catch (dbError) {
                    console.error("Failed to update match status:", dbError);
                }

                io.to(room).emit("match:failed", {
                    matchId,
                    message: error instanceof Error ? error.message : "Debate execution failed."
                });
            }
        })();

        return res.status(202).json({
            success: true,
            message: "Match created. Debate started.",
            matchId,
            status: "running"
        });

    } catch (error) {
        console.error("Create match error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to create match."
        });
    }
};

export const startAftermath = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const matchId = req.params.matchId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (!matchId || Array.isArray(matchId) || !mongoose.isValidObjectId(matchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID."
            });
        }

        const match = await matchModel.findOne({
            _id: matchId,
            userId,
            status: "completed"
        });

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Completed match not found."
            });
        }

        if (!match.verdict) {
            return res.status(400).json({
                success: false,
                message: "The debate verdict is not available."
            });
        }

        const claimedMatch = await matchModel.findOneAndUpdate(
            {
                _id: matchId,
                userId,
                status: "completed",
                aftermathStatus: "not_started"
            },
            {
                $set: {
                    aftermathStatus: "running",
                    currentPhase: "aftermath"
                }
            },
            { returnDocument: "after" }
        );

        if (!claimedMatch) {
            return res.status(409).json({
                success: false,
                message: "Aftermath has already started or completed."
            });
        }

        const io = getIo();
        const room = `user:${userId}`;

        void (async () => {
            try {

                const verdict = match.verdict;

                if (!verdict) {
                    return res.status(400).json({
                        success: false,
                        message: "The debate verdict is not available."
                    });
                }
                const initialState: DebateStateType = {
                    matchId: match._id.toString(),
                    topic: match.topic,
                    positions: match.positions,
                    personalities: {
                        claude: match.personalities.claude,
                        chatgpt: match.personalities.chatgpt
                    },
                    judgingStyle: match.personalities.judgingStyle,

                    claudeOpening: match.rounds[0]?.claude.content ?? "",
                    chatgptOpening: match.rounds[0]?.chatgpt.content ?? "",
                    claudeCounter: match.rounds[1]?.claude.content ?? "",
                    chatgptCounter: match.rounds[1]?.chatgpt.content ?? "",
                    claudeFinal: match.rounds[2]?.claude.content ?? "",
                    chatgptFinal: match.rounds[2]?.chatgpt.content ?? "",

                    verdict: verdict,
                    aftermath: [],
                    aftermathWordCount: 0,
                    aftermathTurnCount: 0,
                    nextSpeaker: "claude",
                    aftermathShouldEnd: false
                }
                const finalState = await runAftermathGraph(
                    initialState,
                    (event, data) => {
                        io.to(room).emit(event, data);
                    }
                );

                await matchModel.updateOne(
                    { _id: matchId, userId, aftermathStatus: "running" },
                    {
                        $set: {
                            aftermath: finalState.aftermath,
                            aftermathStatus: "completed",
                            currentPhase: "completed"
                        }
                    }
                );

            } catch (error) {
                console.error("Aftermath generation failed:", error);

                await matchModel.updateOne(
                    { _id: matchId, userId, aftermathStatus: "running" },
                    {
                        $set: {
                            aftermathStatus: "failed",
                            currentPhase: "completed"
                        }
                    }
                );
            }
        })();

        return res.status(202).json({
            success: true,
            message: "Aftermath generation started.",
            matchId,
            aftermathStatus: "running"
        });

    } catch (error) {
        console.error("Start aftermath error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to start aftermath."
        });
    }
};

export const getRandomTopic = async (req: Request, res: Response) => {
    try {
        const topic = await generateDebateTopic();

        return res.status(200).json({
            success: true,
            topic
        });

    } catch (error) {
        console.error("Topic generation error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate a debate topic."
        });
    }
};

export const getMatchHistory = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        const matches = await matchModel.find({ userId })
            .sort({ createdAt: -1 })
            .select("-__v");

        return res.status(200).json({
            success: true,
            count: matches.length,
            matches
        });

    } catch (error) {
        console.error("Get match history error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve match history."
        });
    }
};

export const getMatchById = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const matchId = req.params.matchId;

        if (!matchId || Array.isArray(matchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID."
            });
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (!mongoose.isValidObjectId(matchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID."
            });
        }

        const match = await matchModel.findOne({
            _id: matchId,
            userId
        });

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found."
            });
        }

        return res.status(200).json({
            success: true,
            match
        });

    } catch (error) {
        console.error("Get match error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve match."
        });
    }
};


export const deleteMatch = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.userId;
        const matchId = req.params.matchId;

        if (!matchId || Array.isArray(matchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID."
            });
        }

        if (!userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required."
            });
        }

        if (!mongoose.isValidObjectId(matchId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid match ID."
            });
        }

        const match = await matchModel.findOne({
            _id: matchId,
            userId
        });

        if (!match) {
            return res.status(404).json({
                success: false,
                message: "Match not found."
            });
        }

        if (match.status === "running") {
            return res.status(409).json({
                success: false,
                message: "A running match cannot be deleted."
            });
        }

        await matchModel.deleteOne({
            _id: matchId,
            userId
        });

        return res.status(200).json({
            success: true,
            message: "Match deleted successfully."
        });

    } catch (error) {
        console.error("Delete match error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to delete match."
        });
    }
};
