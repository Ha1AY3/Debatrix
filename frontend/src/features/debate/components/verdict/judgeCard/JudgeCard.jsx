import React from 'react'
import "./judgeCard.scss"

const JudgeCard = ({ personality }) => {
  return (
    <div className="judge-card">
      <img className="judge-card__logo" src="/deepseek.svg" alt="DeepSeek logo" />

      <h3 className="judge-card__name">DeepSeek</h3>

      <p className="judge-card__role">The Judge</p>

      <div className="judge-card__personality">
        <span>⚖</span>
        {personality}
      </div>
    </div>
  )
}

export default JudgeCard
