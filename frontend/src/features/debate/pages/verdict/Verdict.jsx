import React, { useState } from 'react'
import PageBackground from '../../components/common/pageBackground/PageBackground'
import SetupHeader from '../../components/setup/setupHeader/SetupHeader'
import "./verdict.scss"
import WinnerBanner from '../../components/verdict/winnerBanner/WinnerBanner'
import JudgeCard from '../../components/verdict/judgeCard/JudgeCard'
import JudgeReasoning from '../../components/verdict/judgeReasoning/JudgeReasoning'
import ScoreComparision from '../../components/verdict/scoreComparision/ScoreComparision'
import { useNavigate } from 'react-router'
import { useMatch } from '../../hooks/useMatch'

const Verdict = () => {
    const { match, handleStartAftermath, aftermathLoading } = useMatch();
    const [startError, setStartError] = useState("");
    const verdict = match?.verdict;
    const navigate = useNavigate();

    const handleViewAftermath = async () => {
        try {
            setStartError("");

            if (match.aftermathStatus === "completed") {
                navigate("/aftermath");
                return;
            }

            await handleStartAftermath(match.matchId);

            navigate("/aftermath");

        } catch (error) {
            setStartError(error.message || "Unable to start aftermath.");
        }
    };

    if (!match || !verdict) {
        return <p>Verdict not available yet.</p>;
    }
    return (
        <PageBackground>
            <div className='verdict-page'>
                <SetupHeader title="VERDICT" activeStep="Verdict" />

                <WinnerBanner winner={verdict?.winner === "claude" ? "Claude" : "ChatGPT"} />
                <div className="verdict-page__results">
                    <JudgeCard personality={match?.personalities?.judgingStyle} />
                    <ScoreComparision scores={verdict?.scores} />
                    <JudgeReasoning reasoning={verdict?.reasoning || ""} />
                </div>

                <div className="verdict-page__actions">
                    <button
                        className="verdict-page__back-btn"
                        onClick={() => navigate("/debate", {
                            state: { round: 3 }
                        })}
                    >
                        <span>←</span> Back to Debate
                    </button>

                    <button className="verdict-page__next-btn" onClick={handleViewAftermath} disabled={aftermathLoading}>
                        {aftermathLoading ? "Starting..." : "View Aftermath"} <span>→</span>
                    </button>

                    {startError && <p className="error-message">{startError}</p>}
                </div>
            </div>
        </PageBackground>
    )
}

export default Verdict
