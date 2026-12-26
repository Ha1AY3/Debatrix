import React from 'react'
import "./debateTopic.scss"

const DebateTopic = ({topic}) => {
  return (
        <div className="debate-topic">
            <span>{topic}</span>
        </div>
    );
}

export default DebateTopic
