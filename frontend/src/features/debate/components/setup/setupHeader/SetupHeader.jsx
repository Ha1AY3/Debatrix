import React from 'react'
import "./setupHeader.scss"

const steps = ["Setup", "Debate", "Verdict", "Aftermath"];

const SetupHeader = ({ title, activeStep }) => {
  const steps = ["Setup", "Debate", "Verdict", "Aftermath"];

  return (
    <div className="setup-header">
      <div className="setup-header__title">
        <h1>{title}</h1>
      </div>

      <div className="setup-header__progress">
        <div className='setup-progress__line'></div>
        {steps.map((step, index) => (
          <div key={step} className={`setup-header__step ${activeStep === step ? "active" : ""}`}>
            <span className="setup-header__label">{step}</span>
          </div>
        ))}
      </div>
    </div>
  )
}

export default SetupHeader
