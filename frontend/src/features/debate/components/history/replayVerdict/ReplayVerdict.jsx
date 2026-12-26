import React from 'react'
import "./replayVerdict.scss"

const ReplayVerdict = ({
  winner = "Claude",
  judgePersonality = "Analytical",
  claudeScore = "26.5",
  chatgptScore = "24.8",
  reasoning = "Claude demonstrated stronger logical consistency and addressed the ethical implications more comprehensively.", }) => {

  const isClaude = winner === "Claude";
  return (
    <div className="replay-verdict">

      <div className="replay-verdict__winner">

        <span className="replay-verdict__crown">♛</span>

        <span className="replay-verdict__label">WINNER</span>

        <h2 className="replay-verdict__winner-name">
          {isClaude ? (
            <>
              CLAUD<span className="claude">E</span>
            </>
          ) : (
            <>
              CHAT<span className="chatgpt">GPT</span>
            </>
          )}
        </h2>

      </div>

      <div className="replay-verdict__summary">

        <div className="replay-verdict__judge">
          <img src="/deepseek.svg" alt="DeepSeek logo" />

          <h3>DeepSeek</h3>
          <p>The Judge</p>

          <span>{judgePersonality}</span>
        </div>

        <div className="replay-verdict__score">
          <p>FINAL SCORE</p>

          <div className="replay-verdict__score-values">
            <span className="claude">{claudeScore}</span>
            <span>–</span>
            <span className="chatgpt">{chatgptScore}</span>
          </div>

          <div className="replay-verdict__score-labels">
            <span>Claude</span>
            <span>ChatGPT</span>
          </div>
        </div>

      </div>

      <div className="replay-verdict__reasoning">
        <h3>
          <span>⚖</span>
          Judge's Reasoning
        </h3>

        <p>{reasoning}</p>
      </div>

    </div>
  )
}

export default ReplayVerdict
