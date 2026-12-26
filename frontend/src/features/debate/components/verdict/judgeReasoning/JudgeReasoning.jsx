import React from 'react'
import "./judgeReasoning.scss"

const JudgeReasoning = ({ reasoning }) => {
  return (
    <div className="judge-reasoning">
      <div className="judge-reasoning__header">
        <span className="judge-reasoning__icon">⚖</span>
        <h3>Judge's Reasoning</h3>
      </div>

      <p className="judge-reasoning__content">
        {reasoning}
      </p>
    </div>
  )
}

export default JudgeReasoning
