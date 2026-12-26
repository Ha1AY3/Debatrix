import React from 'react'
import "./argumentCard.scss";

const ArgumentCard = ({ name, personality, position, image, argument, variant, isLoading }) => {
    return (
        <div className={`argument-card argument-card--${variant}`}>
            <div className="argument-card__header">
                <div className="argument-card__identity">
                    <img src={image} alt={`${name} logo`} />

                    <div>
                        <div className="argument-card__name">
                            <h3>{name}</h3>

                            {position && (
                                <span className={`argument-card__position argument-card__position--${position.toLowerCase()}`}>
                                    {position.toUpperCase()}
                                </span>
                            )}
                        </div>

                        <span>{personality}</span>
                    </div>
                </div>
            </div>

            <div className="argument-card__content">
                {isLoading && !argument ? (
                    <p className="argument-card__loading">
                        {name} is thinking
                        <span className="loading-dots">...</span>
                    </p>
                ) : (
                    <p>{argument}</p>
                )}
            </div>
        </div>
    )
}

export default ArgumentCard
