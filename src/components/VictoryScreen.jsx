import { RotateCcw, Home, Trophy, Shield, Star } from 'lucide-react';
import { getSessionStats, getStats } from '../utils/storage.js';
import { DIFFICULTY, TOTAL_WAVES } from '../utils/constants.js';

export default function VictoryScreen({ playerName, score, bestScore, onRestart, onMenu }) {
  const session   = getSessionStats() || {};
  const stats     = getStats();
  const isNewBest = score > 0 && score >= bestScore;
  const diff      = DIFFICULTY[session.difficulty] || DIFFICULTY.NORMAL;

  return (
    <div className="results-screen victory-results">
      {/* Star burst particles */}
      <div className="results-bg-particles">
        {Array.from({ length: 16 }, (_, i) => (
          <div key={i} className="results-particle gold-particle"
            style={{ left: `${(i / 16) * 100}%`, animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>

      <div className="results-card victory-card">
        {/* Stars */}
        <div className="victory-stars-row">
          {Array.from({ length: 5 }, (_, i) => (
            <Star key={i} size={26} fill="#fbbf24" color="#fbbf24"
              className="victory-star-anim"
              style={{ animationDelay: `${i * 0.12}s` }}
            />
          ))}
        </div>

        {/* Badge */}
        <div className="results-badge victory-badge">
          <Trophy size={30} />
        </div>

        <div className="results-title-block">
          <h2 className="results-title victory-title">OCEAN SAVED!</h2>
          <p className="results-subtitle">You have driven back the Abyss. The Core shines eternal.</p>
        </div>

        {/* Player row */}
        <div className="results-player-row">
          <Shield size={16} style={{ color: diff.color }} />
          <span className="results-player-name">{playerName}</span>
          <span className="results-diff-badge" style={{ color: diff.color }}>
            {diff.emoji} {diff.label}
          </span>
        </div>

        {/* Score hero */}
        <div className="results-score-hero">
          <div className="results-score-label">FINAL SCORE</div>
          <div className={`results-score-value victory-score-val ${isNewBest ? 'new-best-score' : ''}`}>
            {score.toLocaleString()}
          </div>
          {isNewBest && <div className="results-new-best">🌊 NEW RECORD!</div>}
        </div>

        {/* Stats grid */}
        <div className="results-stats-grid">
          <ResultStat icon="🌊" label="Waves Cleared"
            value={`${TOTAL_WAVES} / ${TOTAL_WAVES}`} color="#4ade80" />
          <ResultStat icon="💀" label="Enemies Defeated"
            value={(session.enemiesDefeated || 0).toLocaleString()} color="#f87171" />
          <ResultStat icon="❤️" label="Core HP Left"
            value={`${session.oceanHpRemaining || 0}`} color="#22c55e" />
          <ResultStat icon="🏆" label="Best Score"
            value={bestScore.toLocaleString()} color="#fbbf24" />
          <ResultStat icon="🎮" label="Games Played"
            value={stats.gamesPlayed} color="#c084fc" />
          <ResultStat icon="⭐" label="Total Wins"
            value={stats.gamesWon || 0} color="#4ade80" />
        </div>

        {/* Actions */}
        <div className="results-actions">
          <button className="results-btn results-btn-victory" onClick={onRestart}>
            <RotateCcw size={18} /> Play Again
          </button>
          <button className="results-btn results-btn-secondary" onClick={onMenu}>
            <Home size={18} /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
}

function ResultStat({ icon, label, value, color }) {
  return (
    <div className="results-stat">
      <div className="results-stat-icon">{icon}</div>
      <div className="results-stat-label">{label}</div>
      <div className="results-stat-value" style={{ color }}>{value}</div>
    </div>
  );
}
