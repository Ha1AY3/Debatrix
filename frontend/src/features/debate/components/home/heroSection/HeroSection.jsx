import React from 'react'
import "./heroSection.scss"
import FeatureHighlights from '../featureHighlights/FeatureHighlights'
import { Link } from 'react-router'

const HeroSection = () => {
  return (
    <section className="hero-section">
      <div className="hero-section__content">
        <p className="hero-section__eyebrow">THE AI DEBATE GAME</p>

        <h1 className="hero-section__title">
          DEBATRI<span className="hero-section__title-x">X</span>
        </h1>

        <p className="hero-section__subtitle">
          CLAUDE <span>vs</span> CHATGPT
          <span className="hero-section__divider">✦</span>
          JUDGED BY DEEPSEEK
        </p>
      </div>

      <div className="hero-section__action">
        <Link to="/setup-match" className="hero-section__button">
          <span className="hero-section__play">▶</span>
          ENTER THE ARENA
          <span className="hero-section__arrow">→</span>
        </Link>
      </div>
      <FeatureHighlights />
    </section>
  )
}

export default HeroSection
