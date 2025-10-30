import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { gameService } from '../api/gameService';
import { useAuth } from '../context/AuthContext';
import './Leaderboard.css';

const Leaderboard = () => {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user, logout } = useAuth();

  useEffect(() => {
    loadLeaderboard();
  }, []);

  const loadLeaderboard = async () => {
    try {
      const data = await gameService.getLeaderboard();
      setLeaders(data);
    } catch (error) {
      console.error('Failed to load leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="loading">Loading leaderboard...</div>;
  }

  return (
    <div className="leaderboard-container">
      <nav className="game-nav">
        <div className="nav-left">
          <Link to="/game" className="nav-link">Back to Game</Link>
        </div>
        <div className="nav-center">
          <h1>🏆 Leaderboard</h1>
        </div>
        <div className="nav-right">
          <span className="user-info">{user.username}</span>
          <button onClick={logout} className="btn btn-secondary nav-button">
            Logout
          </button>
        </div>
      </nav>

      <div className="leaderboard-content">
        <div className="user-stats">
          <h2>Your Stats</h2>
          <div className="stat-card">
            <div className="stat-item">
              <span className="stat-label">Best Score:</span>
              <span className="stat-value">{user.best_score || 0}</span>
            </div>
            <div className="stat-item">
              <span className="stat-label">Games Played:</span>
              <span className="stat-value">{user.total_games_played || 0}</span>
            </div>
          </div>
        </div>

        <div className="top-players">
          <h2>Top 10 Players</h2>
          <div className="leaderboard-list">
            {leaders.length === 0 ? (
              <p>No players yet. Be the first to play!</p>
            ) : (
              leaders.map((player, index) => (
                <div key={player.id} className="leaderboard-item">
                  <span className="rank">{index + 1}</span>
                  <span className="player-name">{player.username}</span>
                  <span className="player-score">{player.best_score}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Leaderboard;

