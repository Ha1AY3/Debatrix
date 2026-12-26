import React from 'react'
import "./conversationBubble.scss"

const ConversationBubble = ({ name, personality, message, variant, isStreaming = false, isThinking = false }) => {
  const logo = variant === "claude" ? "/claude.svg" : "/chatgpt.svg";
  return (
    <div className={`conversation-bubble conversation-bubble--${variant}`}>
      <img
        className="conversation-bubble__logo"
        src={logo}
        alt={`${name} logo`}
      />

      <div className="conversation-bubble__body">
        <div className="conversation-bubble__identity">
          <h3>{name}</h3>
          <span>{personality || "Default"}</span>
        </div>

        <div className="conversation-bubble__message">
          {isThinking ? (
            <span className="conversation-bubble__thinking">
              Preparing a response
              <span className="thinking-dots">
                <span>.</span>
                <span>.</span>
                <span>.</span>
              </span>
            </span>
          ) : (
            <>
              {message}
              {isStreaming && <span className="typing-cursor">▍</span>}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default ConversationBubble
