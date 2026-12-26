import React from 'react'
import "./featureHighlights.scss"
import { MessageCircle, Scale, Swords } from 'lucide-react';

const features = [
  {
    icon: Swords,
    title: "Compete",
  },
  {
    icon: Scale,
    title: "Get Judged",
  },
  {
    icon: MessageCircle,
    title: "See the Aftermath",
  },
];

const FeatureHighlights = () => {
  return (
    <div className="feature-highlights">
      {features.map(({ icon: Icon, title }) => (
        <div className="feature-highlights__item" key={title}>
          <Icon />
          <span>{title}</span>
        </div>
      ))}
    </div>
  )
}

export default FeatureHighlights
