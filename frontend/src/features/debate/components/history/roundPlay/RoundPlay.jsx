import React from 'react'
import DebateArena from '../../debate/debateArena/DebateArena'
import "./roundPlay.scss"

const RoundPlay = ({ roundNumber, claude, chatgpt }) => {
  return (
    <div className="round-replay">
      <div className="round-replay__header">
        <span className="round-replay__round">
          ROUND {roundNumber}
        </span>

        {/* <span className="round-replay__label">
          Original Arguments
        </span> */}
      </div>

      <DebateArena claude={claude} chatgpt={chatgpt} />
    </div>
  )
}

export default RoundPlay
