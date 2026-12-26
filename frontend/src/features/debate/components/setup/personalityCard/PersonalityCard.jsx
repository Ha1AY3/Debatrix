import React from 'react'
import "./personalityCard.scss";
const PersonalityCard = ({ label, icon, selected, onClick, variant }) => {
  return (
    <button
      type="button"
      className={`personality-card personality-card--${variant} ${selected ? "selected" : ""
        }`}
      onClick={onClick}
    >
      <span className="personality-card__icon">{icon}</span>
      <span className="personality-card__label">{label}</span>

      {selected && (
        <span className="personality-card__check">✓</span>
      )}
    </button>
  )
}

export default PersonalityCard
