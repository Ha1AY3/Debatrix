import React from 'react'
import "./winnerBanner.scss"

const WinnerBanner = ({ winner }) => {
  return (
    <div className="winner-banner">
      <div className="winner-banner__crown">
        <span>♛</span>
      </div>

      <p className="winner-banner__label">WINNER</p>

      <h2 className="winner-banner__name">
        {winner.toLowerCase() === "claude" ? (
          <>
            Claud<span className="winner-banner__claude-accent">e</span>
          </>
        ) : (
          <>
            ChatGP<span className="winner-banner__chatgpt-accent">T</span>
          </>
        )}
      </h2>
    </div>
  )
}

export default WinnerBanner
