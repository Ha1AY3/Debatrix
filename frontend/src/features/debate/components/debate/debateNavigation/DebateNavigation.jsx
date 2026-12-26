import React from 'react'
import "./debateNavigation.scss"

const DebateNavigation = ({ currentRound, onPrevious, onNext, nextDisabled, judgeLoading }) => {
  return (
    <div className="debate-navigation">
      <button className="debate-navigation__previous" onClick={onPrevious} disabled={currentRound == 1}>
        <span>←</span> Previous Round
      </button>

      <button className="debate-navigation__next" onClick={onNext} disabled={nextDisabled || judgeLoading}>
        {currentRound === 3 ? judgeLoading ? "Judge is evaluating..." : "View Verdict" : "Next Round"} <span>→</span>
      </button>
    </div>
  )
}

export default DebateNavigation
