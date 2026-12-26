import { createContext, useContext, useEffect, useRef, useState } from "react";
import { createMatch, deleteMatch, getMatchById, getMatchHistory, getRandomTopic, startAftermath } from "../services/match.api";
import { getSocket } from "../../auth/services/socket.service";
import { AuthContext } from "../../auth/context/auth.context";


export const MatchContext = createContext();

export function MatchProvider({ children }) {
    const [match, setMatch] = useState(null);
    const [matches, setMatches] = useState([]);
    const [topic, setTopic] = useState("");
    const pendingMatchId = useRef(null);
    const eventBuffer = useRef([]);
    const matchRef = useRef(match);
    matchRef.current = match;

    const [aftermathLoading, setAftermathLoading] = useState(false);
    const [restoringMatch, setRestoringMatch] = useState(true);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const { socket } = useContext(AuthContext);

    async function generateTopic() {
        try {
            setLoading(true);
            setError(null);

            const data = await getRandomTopic();

            return data.topic;

        } catch (err) {
            setError(err.response?.data?.message || "Unable to generate a debate topic.");

            throw err;

        } finally {
            setLoading(false);
        }
    }

    async function startMatch(topic, positions, personalities) {
        try {
            setLoading(true);
            setError(null);

            const data = await createMatch(
                topic,
                positions,
                personalities
            );

            sessionStorage.setItem("activeMatchId", data.matchId);
            sessionStorage.setItem("activeRound", "1");

            setMatch({
                matchId: data.matchId,
                topic,
                positions,
                personalities,
                rounds: [],
                completedRounds: [],
                verdict: null,
                judgeLoading: false,
                aftermathStatus: "not_started",
                aftermath: [],
                aftermathStreaming: {
                    claude: "",
                    chatgpt: ""
                },
                status: data.status,
                currentPhase: "opening"
            });

            const bufferedEvents = eventBuffer.current.filter(
                (event) => event.data.matchId === data.matchId
            );

            eventBuffer.current = eventBuffer.current.filter(
                (event) => event.data.matchId !== data.matchId
            );

            pendingMatchId.current = null;

            bufferedEvents.forEach(processMatchEvent);

            return data;

        } catch (err) {
            setError(err.response?.data?.message || "Unable to create match.");

            throw err;

        } finally {
            setLoading(false);
        }
    }

    async function handleStartAftermath(matchId) {
        try {
            if (!match || match.matchId !== matchId) {
                throw new Error("No matching debate found.");
            }

            if (match.aftermathStatus === "completed" || aftermathLoading) {
                return;
            }

            setAftermathLoading(true);
            setError(null);

            const data = await startAftermath(matchId);

            setMatch((prev) => {
                if (!prev || prev.matchId !== matchId) return prev;

                return {
                    ...prev,
                    aftermathStatus: data.aftermathStatus,
                    currentPhase: "aftermath"
                };
            });

            return data;

        } catch (err) {
            setError(err.response?.data?.message || err.message || "Unable to start aftermath.");

            throw err;

        } finally {
            setAftermathLoading(false);
        }
    }

    async function fetchMatchHistory() {
        try {
            setLoading(true);
            setError(null);

            const data = await getMatchHistory();

            setMatches(data.matches);

            return data.matches;

        } catch (err) {
            setError(err.response?.data?.message || "Unable to retrieve match history.");

            throw err;

        } finally {
            setLoading(false);
        }
    }

    async function fetchMatchById(matchId) {
        try {
            setLoading(true);
            setError(null);

            const data = await getMatchById(matchId);

            setMatch({
                ...data.match,
                matchId: data.match._id,

                completedRounds: (data.match.rounds || [])
                    .filter(
                        (round) =>
                            round.claude?.content &&
                            round.chatgpt?.content
                    )
                    .map((round) => Number(round.roundNumber)),

                judgeLoading: false,

                aftermathStreaming: {
                    claude: "",
                    chatgpt: ""
                }
            });

            return data.match;

        } catch (err) {
            setError(err.response?.data?.message || "Unable to retrieve match.");

            throw err;

        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        const restoreMatch = async () => {
            const savedMatchId = sessionStorage.getItem("activeMatchId");

            try {
                if (savedMatchId) {
                    await fetchMatchById(savedMatchId);
                }
            } catch (err) {
                console.error("Unable to restore match:", err);
                sessionStorage.removeItem("activeMatchId");
            } finally {
                setRestoringMatch(false);
            }
        };

        restoreMatch();
    }, []);

    async function removeMatch(matchId) {
        try {
            setLoading(true);
            setError(null);

            const data = await deleteMatch(matchId);

            setMatches((prev) =>
                prev.filter((item) => item._id !== matchId)
            );

            return data;

        } catch (err) {
            setError(err.response?.data?.message || "Unable to delete match.");

            throw err;

        } finally {
            setLoading(false);
        }
    }

    function updateMatch(updates) {
        setMatch((prev) => ({
            ...prev,
            ...updates
        }));
    }

    function resetMatch() {
        setMatch(null);
        setError(null);
        sessionStorage.removeItem("activeMatchId");
        sessionStorage.removeItem("activeRound");
    }

    const handleArgumentChunk = (data) => {
        console.log("HANDLE ARGUMENT CHUNK:", data);
        setMatch((prev) => {
            console.log("PREVIOUS MATCH:", prev);
            if (!prev || prev.matchId !== data.matchId) return prev;

            const roundNumber = {
                opening: 1,
                counterargument: 2,
                final: 3
            }[data.round];

            if (!roundNumber) return prev;

            const rounds = [...prev.rounds];

            let round = rounds.find(
                (item) => item.roundNumber === roundNumber
            );

            if (!round) {
                round = {
                    roundNumber,
                    claude: { content: "" },
                    chatgpt: { content: "" }
                };

                rounds.push(round);
            }

            round = {
                ...round,
                [data.speaker]: {
                    content:
                        round[data.speaker].content + data.token
                }
            };

            const index = rounds.findIndex(
                (item) => item.roundNumber === roundNumber
            );

            rounds[index] = round;

            return { ...prev, rounds };
        });
    };

    function processMatchEvent(event) {
        const { type, data } = event;

        if (type === "argument") {
            handleArgumentChunk(data);
        }

        if (type === "judgeStarted") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    judgeLoading: true,
                    currentPhase: "judging"
                };
            });
        }

        if (type === "verdict") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    verdict: data.verdict,
                    judgeLoading: false,
                    currentPhase: "verdict"
                };
            });
        }

        if (type === "aftermath") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    aftermath: [...prev.aftermath, data.message],
                    aftermathStreaming: {
                        ...prev.aftermathStreaming,
                        [data.message.speaker]: ""
                    }
                };
            });
        }

        if (type === "completed") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    status: "completed",
                    currentPhase: "verdict",
                    verdict: data.verdict,
                    judgeLoading: false
                };
            });
        }

        if (type === "roundCompleted") {
            const roundNumber = {
                opening: 1,
                counterargument: 2,
                final: 3
            }[data.round];

            if (!roundNumber) return;

            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    completedRounds: [
                        ...new Set([
                            ...(prev.completedRounds || []),
                            roundNumber
                        ])
                    ]
                };
            });
        }

        if (type === "failed") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return { ...prev, status: "failed" };
            });

            setError(data.message);
        }

        if (type === "roundStarted") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    currentPhase: data.round
                };
            });
        }

        if (type === "argumentCompleted") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                const roundNumber = {
                    opening: 1,
                    counterargument: 2,
                    final: 3
                }[data.round];

                const rounds = [...prev.rounds];
                const index = rounds.findIndex(
                    (item) => item.roundNumber === roundNumber
                );

                if (index === -1) return prev;

                rounds[index] = {
                    ...rounds[index],
                    [data.speaker]: {
                        content: data.content
                    }
                };

                return { ...prev, rounds };
            });
        }

        if (type === "aftermathStarted") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return { ...prev, aftermathStatus: "running", currentPhase: "aftermath" };
            });
        }

        if (type === "aftermathChunk") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    aftermathStreaming: {
                        ...prev.aftermathStreaming,
                        [data.speaker]:
                            (prev.aftermathStreaming?.[data.speaker] || "") + data.token
                    }
                };
            });
        }

        if (type === "aftermathCompleted") {
            console.log("PROCESSING AFTERMATH COMPLETED:", data);
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    aftermathStatus: "completed",
                    aftermath: data.aftermath,
                    currentPhase: "completed"
                };
            });
        }

        if (type === "aftermathError") {
            setMatch((prev) => {
                if (!prev || prev.matchId !== data.matchId) return prev;

                return {
                    ...prev,
                    aftermathStatus: "failed",
                    currentPhase: "verdict"
                };
            });

            setError(data.message || "Aftermath generation failed.");
        }
    }


    useEffect(() => {
        if (!socket) return;

        const handleDebateStarted = (data) => {
            if (matchRef.current?.matchId === data.matchId) {
                return;
            }

            pendingMatchId.current = data.matchId;

            eventBuffer.current = eventBuffer.current.filter(
                (event) => event.data.matchId !== data.matchId
            );
        };

        const handleIncomingEvent = (type) => (data) => {
            const currentMatch = matchRef.current;

            if (pendingMatchId.current === data.matchId || !currentMatch || currentMatch.matchId !== data.matchId) {
                eventBuffer.current.push({ type, data });
                return;
            }
            processMatchEvent({ type, data });
        };

        const handleArgument = handleIncomingEvent("argument");
        const handleJudgeStarted = handleIncomingEvent("judgeStarted");
        const handleVerdict = handleIncomingEvent("verdict");
        const handleAftermath = handleIncomingEvent("aftermath");
        const handleCompleted = handleIncomingEvent("completed");
        const handleRoundCompleted = handleIncomingEvent("roundCompleted");
        const handleFailed = handleIncomingEvent("failed");
        const handleRoundStarted = handleIncomingEvent("roundStarted");
        const handleArgumentCompleted = handleIncomingEvent("argumentCompleted");
        const handleAftermathStarted = handleIncomingEvent("aftermathStarted");
        const handleAftermathChunk = handleIncomingEvent("aftermathChunk");
        const handleAftermathCompleted = handleIncomingEvent("aftermathCompleted");
        const handleAftermathError = handleIncomingEvent("aftermathError");


        socket.on("debate:started", handleDebateStarted);
        socket.on("debate:argument:chunk", handleArgument);
        socket.on("judge:started", handleJudgeStarted);
        socket.on("judge:verdict", handleVerdict);
        socket.on("aftermath:message", handleAftermath);
        socket.on("match:completed", handleCompleted);
        socket.on("debate:round:completed", handleRoundCompleted);
        socket.on("match:failed", handleFailed);
        socket.on("debate:round:started", handleRoundStarted);
        socket.on("debate:argument:completed", handleArgumentCompleted);
        socket.on("aftermath:started", handleAftermathStarted);
        socket.on("aftermath:chunk", handleAftermathChunk);
        socket.on("aftermath:completed", handleAftermathCompleted);
        socket.on("aftermath:error", handleAftermathError);


        return () => {
            socket.off("debate:started", handleDebateStarted);
            socket.off("debate:argument:chunk", handleArgument);
            socket.off("judge:started", handleJudgeStarted);
            socket.off("judge:verdict", handleVerdict);
            socket.off("aftermath:message", handleAftermath);
            socket.off("match:completed", handleCompleted);
            socket.off("debate:round:completed", handleRoundCompleted);
            socket.off("match:failed", handleFailed);

            socket.off("debate:round:started", handleRoundStarted);
            socket.off("debate:argument:completed", handleArgumentCompleted);
            socket.off("aftermath:started", handleAftermathStarted);
            socket.off("aftermath:chunk", handleAftermathChunk);
            socket.off("aftermath:completed", handleAftermathCompleted);
            socket.off("aftermath:error", handleAftermathError);
        };
    }, [socket]);


    return (
        <MatchContext.Provider value={{
            match,
            setMatch,
            matches,
            setMatches,
            topic,
            setTopic,

            loading,
            error,
            handleStartAftermath,
            aftermathLoading,
            generateTopic,
            startMatch,
            fetchMatchHistory,
            fetchMatchById,
            removeMatch,

            updateMatch,
            resetMatch
        }}>
            {children}
        </MatchContext.Provider>
    )

}