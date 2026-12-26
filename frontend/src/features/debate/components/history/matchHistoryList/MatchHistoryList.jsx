import React from 'react'
import "./matchHistoryList.scss"
import MatchHistoryCard from '../matchHistoryCard/MatchHistoryCard';

const MatchHistoryList = ({ matches, onPlay, onDelete }) => {
    if (!matches || matches.length === 0) {
        return (
            <div className="match-history-list__empty">
                <p>No matches yet.</p>
                <span>Your completed debates will appear here.</span>
            </div>
        );
    }
    return (
        <section className="match-history-list">
            {matches.map((match) => (
                <MatchHistoryCard
                    key={match._id}
                    match={match}
                    onPlay={onPlay}
                    onDelete={onDelete}
                />
            ))}
        </section>
    )
}

export default MatchHistoryList
