import React, { useState } from 'react'
import { BriefcaseBusiness, ChartNoAxesColumnIncreasing, ChevronDown, Crown, Feather, Gavel, GraduationCap, Heart, Lightbulb, MessageCircle, Scale, Sprout, Zap } from "lucide-react";
import "./personalitySelector.scss"
import PersonalityCard from '../personalityCard/PersonalityCard';
import { useNavigate } from 'react-router';
import { useMatch } from '../../../hooks/useMatch';

const PersonalitySelector = () => {
    const { topic, startMatch, loading, error } = useMatch();
    const [claudePersonality, setClaudePersonality] = useState("Academic");
    const [chatgptPersonality, setChatgptPersonality] = useState("Proud");
    const [deepseekPersonality, setDeepseekPersonality] = useState("Analytical");

    const [claudePosition, setClaudePosition] = useState("for");
    const [chatgptPosition, setChatgptPosition] = useState("against");
    const [openPosition, setOpenPosition] = useState(null);

    const navigate = useNavigate();

    function handleClaudePositionChange(e) {
        const position = e.target.value;

        setClaudePosition(position);
        setChatgptPosition(position === "for" ? "against" : "for");
    }

    function handleChatgptPositionChange(e) {
        const position = e.target.value;

        setChatgptPosition(position);
        setClaudePosition(position === "for" ? "against" : "for");
    }

    async function handleStartDebate() {
        if (!topic.trim()) {
            return;
        }

        const positions = {
            claude: claudePosition,
            chatgpt: chatgptPosition
        };

        const personalities = {
            claude: claudePersonality.toLowerCase(),
            chatgpt: chatgptPersonality.toLowerCase(),
            judgingStyle: deepseekPersonality.toLowerCase()
        };

        try {
            await startMatch(topic, positions, personalities);
            navigate("/debate");
        } catch (err) {
            console.error("Failed to start debate:", err);
        }
    }

    const personalityGroups = [
        {
            name: "Claude",
            image: "/claude.svg",
            variant: "claude",
            selected: claudePersonality,
            setSelected: setClaudePersonality,
            position: claudePosition,
            onPositionChange: handleClaudePositionChange,
            options: [
                { label: "Kind", icon: <Heart /> },
                { label: "Academic", icon: <GraduationCap /> },
                { label: "Philosophical", icon: <Lightbulb /> },
                { label: "Proud", icon: <Crown /> }
            ]
        },
        {
            name: "ChatGPT",
            image: "/chatgpt.svg",
            variant: "chatgpt",
            selected: chatgptPersonality,
            setSelected: setChatgptPersonality,
            position: chatgptPosition,
            onPositionChange: handleChatgptPositionChange,
            options: [
                { label: "Aggressive", icon: <Zap /> },
                { label: "Entrepreneur", icon: <BriefcaseBusiness /> },
                { label: "Humble", icon: <Sprout /> },
                { label: "Socratic", icon: <MessageCircle /> }
            ]
        },
        {
            name: "DeepSeek",
            subtitle: "Judge",
            image: "/deepseek.svg",
            variant: "deepseek",
            selected: deepseekPersonality,
            setSelected: setDeepseekPersonality,
            options: [
                { label: "Balanced", icon: <Scale /> },
                { label: "Strict", icon: <Gavel /> },
                { label: "Analytical", icon: <ChartNoAxesColumnIncreasing /> },
                { label: "Lenient", icon: <Feather /> }
            ]
        }
    ];
    return (
        <section className="personality-selector">
            <div className="personality-selector__columns">
                {personalityGroups.map((group) => (
                    <div className={`personality-selector__column personality-selector__column--${group.variant}`} key={group.name}>
                        <div className="personality-selector__heading">
                            <img src={group.image} alt={group.name} />
                            <h3>{group.name}</h3>

                            {group.position ? (
                                <div className="personality-selector__position">
                                    <button
                                        type="button"
                                        className="personality-selector__position-btn"
                                        onClick={() =>
                                            setOpenPosition(
                                                openPosition === group.name ? null : group.name
                                            )
                                        }
                                    >
                                        {group.position === "for" ? "For" : "Against"}
                                        <ChevronDown size={15} />
                                    </button>

                                    {openPosition === group.name && (
                                        <div className="personality-selector__position-menu">
                                            {["for", "against"].map((position) => (
                                                <button
                                                    type="button"
                                                    key={position}
                                                    className={group.position === position ? "active" : ""}
                                                    onClick={() => {
                                                        group.onPositionChange({
                                                            target: { value: position }
                                                        });
                                                        setOpenPosition(null);
                                                    }}
                                                >
                                                    {position === "for" ? "For" : "Against"}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            ) : (
                                <span>Judge</span>
                            )}
                        </div>

                        <div className="personality-selector__options">
                            {group.options.map((option) => (
                                <PersonalityCard
                                    key={option.label}
                                    label={option.label}
                                    icon={option.icon}
                                    variant={group.variant}
                                    selected={group.selected === option.label}
                                    onClick={() => group.setSelected(option.label)}
                                />
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            <div className="setup-match-page__actions">
                <button className="setup-match-page__start-btn" onClick={handleStartDebate} disabled={loading || !topic.trim()}>
                    {loading ? "CREATING MATCH..." : "START DEBATE"}
                    <span>→</span>
                </button>
            </div>
            {error && (
                <p className="personality-selector__error">
                    {error}
                </p>
            )}
        </section>
    )
}

export default PersonalitySelector
