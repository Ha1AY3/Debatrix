import React, { useEffect, useState } from 'react'
import "./savedMatch.scss";
import { useLocation, useNavigate, useParams } from 'react-router';
import PageBackground from '../../components/common/pageBackground/PageBackground';
import ReplaySection from '../../components/history/replaySection/ReplaySection';
import RoundPlay from '../../components/history/roundPlay/RoundPlay';
import WinnerBanner from '../../components/verdict/winnerBanner/WinnerBanner';
import JudgeCard from '../../components/verdict/judgeCard/JudgeCard';
import ScoreComparision from '../../components/verdict/scoreComparision/ScoreComparision';
import JudgeReasoning from '../../components/verdict/judgeReasoning/JudgeReasoning';
import ReplayVerdict from '../../components/history/replayVerdict/ReplayVerdict';
import { getMatchById } from '../../services/match.api';

const SavedMatch = () => {
    const { matchId } = useParams();
    const navigate = useNavigate();

    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        let isMounted = true;

        const fetchSavedMatch = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getMatchById(matchId);

                if (isMounted) {
                    setMatch(data.match);
                }

            } catch (err) {
                if (isMounted) {
                    setError(err.response?.data?.message || "Unable to retrieve this debate.");
                }
            } finally {
                if (isMounted) {
                    setLoading(false);
                }
            }
        };

        fetchSavedMatch();

        return () => {
            isMounted = false;
        };
    }, [matchId]);

    if (loading) {
        return (
            <PageBackground>
                <div className="saved-match-page__status">
                    <p>Loading your debate replay...</p>
                </div>
            </PageBackground>
        );
    }

    if (error || !match) {
        return (
            <PageBackground>
                <div className="saved-match-page__status">
                    <p>{error || "Match not found."}</p>
                    <button onClick={() => navigate("/history")}>
                        Back to History
                    </button>
                </div>
            </PageBackground>
        );
    }

    const getRound = (roundNumber) => {
        return match.rounds?.find(
            (round) => Number(round.roundNumber) === roundNumber
        );
    };

    const getPersonality = (personality) => {
        return personality ? personality.charAt(0).toUpperCase() + personality.slice(1) : "Unknown";
    };

    const getScore = (debater) => {
        return match.verdict?.scores?.[debater]?.total ?? "--";
    };

    const verdict = match.verdict;
    return (
        <PageBackground>
            <main className="saved-match-page">
                <div className="saved-match-page__header">
                    <h1>DEBATE REPLAY</h1>
                </div>

                <section className="saved-match-page__topic">
                    <p>DEBATE TOPIC</p>
                    <h2>{match.topic}</h2>
                </section>

                <section className="saved-match-page__content">
                    <ReplaySection
                        number="01"
                        title="Round 1 — Opening Arguments"
                        subtitle="Original arguments from both debaters"
                        defaultOpen={false}
                    >
                        <RoundPlay
                            roundNumber={1}
                            claude={{
                                personality: getPersonality(match.personalities?.claude),
                                position: match.positions?.claude,
                                argument: getRound(1)?.claude?.content || "No argument available."
                            }}
                            chatgpt={{
                                personality: getPersonality(match.personalities?.chatgpt),
                                position: match.positions?.chatgpt,
                                argument: getRound(1)?.chatgpt?.content || "No argument available."
                            }}
                        />
                    </ReplaySection>

                    <ReplaySection
                        number="02"
                        title="Round 2 — Counterarguments"
                        subtitle="Responses and counterpoints from both debaters"
                    >
                        <RoundPlay
                            roundNumber={2}
                            claude={{
                                personality: getPersonality(match.personalities?.claude),
                                position: match.positions?.claude,
                                argument: getRound(2)?.claude?.content || "No argument available."
                            }}
                            chatgpt={{
                                personality: getPersonality(match.personalities?.chatgpt),
                                position: match.positions?.chatgpt,
                                argument: getRound(2)?.chatgpt?.content || "No argument available."
                            }}
                        />
                    </ReplaySection>

                    <ReplaySection
                        number="03"
                        title="Round 3 — Final Arguments"
                        subtitle="Closing arguments from both debaters"
                    >
                        <RoundPlay
                            roundNumber={3}
                            claude={{
                                personality: getPersonality(match.personalities?.claude),
                                position: match.positions?.claude,
                                argument: getRound(3)?.claude?.content || "No argument available."
                            }}
                            chatgpt={{
                                personality: getPersonality(match.personalities?.chatgpt),
                                position: match.positions?.chatgpt,
                                argument: getRound(3)?.chatgpt?.content || "No argument available."
                            }}
                        />
                    </ReplaySection>


                    {verdict && (
                        <ReplaySection
                            number="04"
                            title="The Verdict"
                            subtitle="Original judgement and final scores"
                        >
                            <ReplayVerdict
                                winner={getPersonality(verdict.winner)}
                                judgePersonality={getPersonality(match.personalities?.judgingStyle)}
                                claudeScore={getScore("claude")}
                                chatgptScore={getScore("chatgpt")}
                                reasoning={verdict.reasoning}
                            />
                        </ReplaySection>
                    )}

                    {match.aftermath?.length > 0 && (
                        <ReplaySection
                            number="05"
                            title="Aftermath"
                            subtitle="The conversation after the verdict"
                        >
                            <div className="saved-match-page__aftermath">
                                {match.aftermath
                                    .slice()
                                    .sort((a, b) => a.sequence - b.sequence)
                                    .map((message, index) => (
                                        <div
                                            key={message.sequence ?? index}
                                            className={`saved-match-page__aftermath-message saved-match-page__aftermath-message--${message.speaker}`}
                                        >
                                            <span>
                                                {getPersonality(message.speaker)}
                                            </span>

                                            <p>{message.content}</p>
                                        </div>
                                    ))}
                            </div>
                        </ReplaySection>
                    )}

                </section>

                <div className="saved-match-page__footer">
                    <button
                        className="saved-match-page__back-btn"
                        onClick={() => navigate("/history")}
                    >
                        ← Back to History
                    </button>
                </div>
            </main>
        </PageBackground>
    )
}

export default SavedMatch
