import React from 'react'
import PageBackground from '../../components/common/pageBackground/PageBackground'
import SetupHeader from '../../components/setup/setupHeader/SetupHeader';
import ConversationProgress from '../../components/aftermath/conversationProgress/ConversationProgress';
import ConversationBubble from '../../components/aftermath/conversationBubble/ConversationBubble';
import "./afterMath.scss"
import { useNavigate } from 'react-router';
import { useMatch } from '../../hooks/useMatch';
import Loading from '../../../../components/loading/Loading';

const AfterMath = () => {
  const { match } = useMatch();
  const conversations = match?.aftermath || [];

  const streaming = match?.aftermathStreaming || {};

  const isCurrentlyStreaming = Boolean(streaming.claude) || Boolean(streaming.chatgpt);

  const lastSpeaker = conversations.at(-1)?.speaker;

  const nextSpeaker = lastSpeaker === "claude" ? "chatgpt" : "claude";

  const isPreparingNext =
    match?.aftermathStatus === "running" &&
    conversations.length > 0 &&
    !isCurrentlyStreaming;

  const navigate = useNavigate();

  if (!match) {
    return <p>No active debate found.</p>;
  }

  const isWaiting =
    match.aftermathStatus === "running" &&
    conversations.length === 0 &&
    !match.aftermathStreaming?.claude &&
    !match.aftermathStreaming?.chatgpt;
  return (
    <PageBackground>
      <div className="aftermath-page">
        <SetupHeader title="AFTERMATH" activeStep="Aftermath" />

        <div className="aftermath-page__conversation-header">
          <p>A post-debate conversation between the debaters.</p>
        </div>

        {isWaiting && (
          <Loading message="The debaters are preparing their final thoughts..." />
        )}

        {match.aftermathStatus === "failed" && (
          <p className="aftermath-page__error">
            Aftermath generation failed. Please return to the verdict page and try again.
          </p>
        )}

        <section className="aftermath-page__conversation">
          {conversations.map((conversation) => (
            <ConversationBubble
              key={conversation.sequence}
              name={conversation.speaker === "claude" ? "Claude" : "ChatGPT"}
              personality={
                conversation.speaker === "claude"
                  ? match.personalities.claude
                  : match.personalities.chatgpt
              }
              message={conversation.content}
              variant={conversation.speaker}
            />
          ))}
          {isPreparingNext && (
            <ConversationBubble
              name={nextSpeaker === "claude" ? "Claude" : "ChatGPT"}
              personality={match.personalities[nextSpeaker]}
              message=""
              variant={nextSpeaker}
              isThinking={true}
            />
          )}
          {["claude", "chatgpt"].map((speaker) => {
            const streamingText = match?.aftermathStreaming?.[speaker];

            if (!streamingText) return null;

            return (
              <ConversationBubble
                key={`streaming-${speaker}`}
                name={speaker === "claude" ? "Claude" : "ChatGPT"}
                personality={match.personalities[speaker]}
                message={streamingText}
                variant={speaker}
                isStreaming={true}
              />
            );
          })}
        </section>

        <div className="aftermath-page__actions">
          <button
            className="aftermath-page__new-match-btn"
            onClick={() => navigate("/setup-match")}
          >
            <span>New Match</span>
            <span>→</span>
          </button>
        </div>
      </div>
    </PageBackground>
  )
}

export default AfterMath
