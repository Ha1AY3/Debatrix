import React, { useState } from 'react'
import "./replaySection.scss"

const ReplaySection = ({ number, title, children, defaultOpen = false }) => {

  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <section className={`replay-section ${isOpen ? "replay-section--open" : ""}`}>
      <button
        className="replay-section__header"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-expanded={isOpen}
      >
        <div className="replay-section__heading">
          <span className="replay-section__number">
            {number}
          </span>

          <div className="replay-section__title-group">
            <h2>{title}</h2>
            {/* {subtitle && <p>{subtitle}</p>} */}
          </div>
        </div>

        <span className="replay-section__toggle">
          <span>{isOpen ? "−" : "+"}</span>
        </span>
      </button>

      <div className="replay-section__collapse">
        <div className="replay-section__content">
          {children}
        </div>
      </div>
    </section>
  )
}

export default ReplaySection
