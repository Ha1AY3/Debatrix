import React, { useState } from 'react'
import "./topicInput.scss"
import { Shuffle } from 'lucide-react'
import { useMatch } from '../../../hooks/useMatch';

const TopicInput = () => {
  const { topic, setTopic, generateTopic } = useMatch();
  const [loading, setLoading] = useState(false);

  async function handleShuffle() {
    try {
      setLoading(true);

      const generatedTopic = await generateTopic();
      setTopic(generatedTopic);

    } catch (error) {
      console.error("Topic generation failed:", error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="topic-input">
      <label className="topic-input__label">
        Debate Topic
      </label>

      <div className="topic-input__field">
        <input
          type="text"
          placeholder="Enter a topic for the debate..."
          aria-label="Debate topic"
          value={topic}
          onChange={(e) => {
            setTopic(e.target.value);
          }}
        />

        <button
          type="button"
          className="topic-input__shuffle"
          aria-label="Generate random topic"
          onClick={handleShuffle}
          disabled={loading}
        >
          <Shuffle size={19} />
        </button>
      </div>
    </div>
  )
}

export default TopicInput
