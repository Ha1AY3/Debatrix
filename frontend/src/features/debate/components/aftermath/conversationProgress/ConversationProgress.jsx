import React from 'react'
import "./conversationProgress.scss"

const ConversationProgress = ({ currentTurn = 1, totalTurns = 6 }) => {
  return (
    <div className="conversation-progress">
      <span className="conversation-progress__label">
        Turn {currentTurn} / {totalTurns}
      </span>

      <div className="conversation-progress__dots">
        {Array.from({ length: totalTurns }, (_, index) => (
          <span
            key={index}
            className={`conversation-progress__dot ${index < currentTurn ? "active" : ""
              }`}
          />
        ))}
      </div>
    </div>
  )
}

export default ConversationProgress
