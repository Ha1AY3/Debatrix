import React from 'react'
import "./debateArena.scss"
import ArgumentCard from '../argumentCard/ArgumentCard'

const DebateArena = ({ claude, chatgpt, claudeLoading, chatgptLoading }) => {
    return (
        <section className="debate-arena">
            <div className="debate-arena__cards">
                <ArgumentCard
                    name="Claude"
                    personality={claude.personality}
                    position={claude.position}
                    image="/claude.svg"
                    variant="claude"
                    argument={claude.argument}
                    isLoading={claudeLoading}
                />

                <div className="debate-arena__vs">VS</div>

                <ArgumentCard
                    name="ChatGPT"
                    personality={chatgpt.personality}
                    position={chatgpt.position}
                    image="/chatgpt.svg"
                    variant="chatgpt"
                    argument={chatgpt.argument}
                    isLoading={chatgptLoading}
                />
            </div>
        </section>
    )
}

export default DebateArena
