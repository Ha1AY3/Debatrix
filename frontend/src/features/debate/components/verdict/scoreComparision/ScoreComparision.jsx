import React from 'react'
import "./scoreComparision.scss"


const ScoreComparision = ({ scores }) => {

  if (!scores) return null;

  const criteria = [
    {
      name: "Clarity",
      claude: scores.claude.clarity,
      chatgpt: scores.chatgpt.clarity,
    },
    {
      name: "Logic",
      claude: scores.claude.logic,
      chatgpt: scores.chatgpt.logic,
    },
    {
      name: "Counterargument",
      claude: scores.claude.counterargumentStrength,
      chatgpt: scores.chatgpt.counterargumentStrength,
    },
  ];

  return (
    <div className="score-comparison">

      <div className="score-comparison__header">
        <span>Criterion</span>
        <span className="score-comparison__claude-heading">
          Claude
        </span>
        <span className="score-comparison__chatgpt-heading">
          ChatGPT
        </span>
      </div>

      <div className="score-comparison__body">
        {criteria.map((item) => (
          <div className="score-comparison__row" key={item.name}>

            <span className="score-comparison__criterion">
              {item.name}
            </span>

            <div className="score-comparison__score">
              <div className="score-comparison__bar score-comparison__bar--claude">
                <span style={{ width: `${item.claude * 10}%` }} />
              </div>
              <strong className="score-comparison__claude-score">
                {item.claude.toFixed(1)}
              </strong>
            </div>

            <div className="score-comparison__score">
              <div className="score-comparison__bar score-comparison__bar--chatgpt">
                <span style={{ width: `${item.chatgpt * 10}%` }} />
              </div>
              <strong className="score-comparison__chatgpt-score">
                {item.chatgpt.toFixed(1)}
              </strong>
            </div>

          </div>
        ))}
      </div>

      <div className="score-comparison__total">
        <div className="score-comparison__total-label">
          <strong>Total</strong>
          <span>(/30)</span>
        </div>

        <strong className="score-comparison__claude-total">
          {scores.claude.total.toFixed(1)}
        </strong>

        <strong className="score-comparison__chatgpt-total">
          {scores.chatgpt.total.toFixed(1)}
        </strong>
      </div>

    </div>
  );
}

export default ScoreComparision
