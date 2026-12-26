import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from "react-router";
import PageBackground from '../../components/common/pageBackground/PageBackground'
import SetupHeader from '../../components/setup/setupHeader/SetupHeader'
import RoundProgress from '../../components/debate/roundProgress/RoundProgress'
import "./liveDebate.scss"
import DebateTopic from '../../components/debate/debateTopic/DebateTopic'
import DebateArena from '../../components/debate/debateArena/DebateArena'
import DebateNavigation from '../../components/debate/debateNavigation/DebateNavigation'
import { useMatch } from '../../hooks/useMatch';

const LiveDebate = () => {
  const { match } = useMatch();

  const location = useLocation();

  const [currentRound, setCurrentRound] = useState(() => {
    const savedRound = sessionStorage.getItem("activeRound");

    return location.state?.round ?? (Number(savedRound) || 1);
  });

  useEffect(() => {
    sessionStorage.setItem("activeRound", currentRound);
  }, [currentRound]);

  const navigate = useNavigate();

  const currentArguments = match?.rounds?.find(
    (round) => round.roundNumber === currentRound
  );

  const handleNext = () => {
    if (currentRound < 3) {
      const nextRound = currentRound + 1;

      if (!match?.completedRounds?.includes(currentRound)) return;

      setCurrentRound(nextRound);
      return;
    }

    if (!match?.verdict || match?.judgeLoading) return;

    navigate("/verdict");
  };

  const handlePrevious = () => {
    if (currentRound > 1) {
      setCurrentRound((prev) => prev - 1);
    }
  };

  const nextDisabled = currentRound === 3
    ? !match?.verdict || match?.judgeLoading
    : !match?.completedRounds?.includes(currentRound);

  if (!match) {
    return <p>No active debate found.</p>;
  }
  return (
    <PageBackground>
      <div className='debate-page'>
        <SetupHeader title="DEBATE" activeStep="Debate" />

        <RoundProgress currentRound={currentRound} />

        <DebateTopic topic={match?.topic || ""} />

        <DebateArena claude={{
          personality: match?.personalities?.claude,
          position: match.positions.claude,
          argument: currentArguments?.claude?.content || ""
        }} chatgpt={{
          personality: match?.personalities?.chatgpt,
          position: match.positions.chatgpt,
          argument: currentArguments?.chatgpt?.content || ""
        }}
          claudeLoading={
            !currentArguments?.claude?.content &&
            !match?.completedRounds?.includes(currentRound)
          }
          chatgptLoading={
            !currentArguments?.chatgpt?.content &&
            !match?.completedRounds?.includes(currentRound)
          } />

        <DebateNavigation
          currentRound={currentRound}
          onPrevious={handlePrevious}
          onNext={handleNext}
          judgeLoading={match?.judgeLoading}
          nextDisabled={nextDisabled}
        />
      </div>
    </PageBackground>
  )
}

export default LiveDebate
