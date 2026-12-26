import React, { useEffect } from 'react'
import PageBackground from '../../components/common/pageBackground/PageBackground'
import MatchHistoryList from '../../components/history/matchHistoryList/MatchHistoryList';
import { useNavigate } from 'react-router';
import "./matchHistory.scss"
import { useMatch } from '../../hooks/useMatch';
import Loading from '../../../../components/loading/Loading';

const MatchHistory = () => {

  const navigate = useNavigate();

  const { matches, fetchMatchHistory, loading, error, removeMatch } = useMatch();

  useEffect(() => {
    fetchMatchHistory();
  }, []);

  const handlePlay = (match) => {
    navigate(`/history/${match._id}`);
  };

  const handleDelete = async (matchId) => {
    try {
      await removeMatch(matchId);
    } catch (err) {
      console.error("Unable to delete match:", err);
    }
  };

  if (loading) {
    return <Loading message="Retrieving your debate history..." />;
  }

  return (
    <PageBackground>
      <main className="history-page">
        <h1 className="history-page__title">MATCH HISTORY</h1>

        {error ? (
          <p className="error-message">{error}</p>
        ) : (
          <MatchHistoryList matches={matches} onPlay={handlePlay} onDelete={handleDelete} />
        )}
      </main>
    </PageBackground>
  )
}

export default MatchHistory
