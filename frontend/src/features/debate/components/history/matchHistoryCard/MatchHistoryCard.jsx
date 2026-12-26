import React from 'react'
import "./matchHistoryCard.scss"

const MatchHistoryCard = ({ match, onPlay, onDelete }) => {
  const winner = match.verdict?.winner;
  return (
    <article className="match-history-card">
      <div className="match-history-card__id">
        #{match._id.slice(0, 4).toUpperCase()}
      </div>

      <div className="match-history-card__details">
        <h3>{match.topic}</h3>

        <div className="match-history-card__personalities">
          <span className="match-history-card__claude">
            <img src="/claude.svg" alt="" />
            {match.personalities.claude}
          </span>

          <span className="match-history-card__chatgpt">
            <img src="/chatgpt.svg" alt="" />
            {match.personalities.chatgpt}
          </span>

          <span className="match-history-card__judge">
            <img src="/deepseek.svg" alt="" />
            {match.personalities.judgingStyle}
          </span>
        </div>
      </div>

      <div className="match-history-card__winner">
        <span className="match-history-card__winner-label">
          Winner
        </span>

        {winner ? (
          <div className={`match-history-card__winner-name match-history-card__winner-name--${winner}`}>
            <img src={winner === "claude" ? "/claude.svg" : "/chatgpt.svg"} alt="" />
            {winner === "claude" ? "Claude" : "ChatGPT"}
          </div>
        ) : (
          <span className="match-history-card__winner-name">
            Not decided
          </span>
        )}
      </div>

      <div className="match-history-card__scores">
        <span className="match-history-card__claude-score">
          {match.verdict?.scores?.claude?.total ?? "-"}
        </span>
        <span>–</span>
        <span className="match-history-card__chatgpt-score">
          {match.verdict?.scores?.chatgpt?.total ?? "-"}
        </span>
      </div>

      <span className="match-history-card__date">
        {new Date(match.createdAt).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric"
        })}
      </span>

      <div className="match-history-card__actions">
        <button
          className="match-history-card__play-btn"
          onClick={() => onPlay(match)}
          aria-label="View saved match"
          title="View saved match"
        >
          <span>▶</span>
        </button>

        <button
          className="match-history-card__delete-btn"
          onClick={() => onDelete(match._id)}
          aria-label="Delete match"
          title="Delete match"
          disabled={match.status === "running"}
        >
          <span>🗑</span>
        </button>
      </div>
    </article>
  )
}

export default MatchHistoryCard
