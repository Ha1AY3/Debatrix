import React from 'react'
import "./roundProgress.scss"

const RoundProgress = ({ currentRound = 1 }) => {
    return (
        <div className="round-progress">
            {[1, 2, 3].map((round) => (
                <div
                    key={round}
                    className={`round-progress__step ${round <= currentRound ? "active" : ""}`}
                />
            ))}
        </div>
    )
}

export default RoundProgress
