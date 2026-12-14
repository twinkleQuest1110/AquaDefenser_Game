import { RotateCcw, Home, Trophy, Shield, Skull } from 'lucide-react';
import { getSessionStats, getStats } from '../utils/storage.js';
import { DIFFICULTY, TOTAL_WAVES } from '../utils/constants.js';

export default function GameOver({ playerName, score, bestScore, onRestart, onMenu }) {
  const session  = getSessionStats() || {};
  const stats    = getStats();
  const isNewBest = score > 0 && score >= bestScore;
  const diff     = DIFFICULTY[session.difficulty] || DIFFICULTY.NORMAL;

  const hpPct = ((session.oceanHpRemaining || 0) / 100) * 100;

  return (
    <div className="results-screen game-over-results">
      {/* Animated background */}
      <div className="results-bg-particles">
        {Array.from({ length: 12 }, (_, i) => (
          <div key={i} className="results-particle red-particle"
            style={{ left: `${(i / 12) * 100}%`, animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>

      <div className="results-card">
        {/* Top badge */}
        <div className="results-badge defeat-badge">
          <Skull size={28} />
        </div>

        <div className="results-title-block">
          <h2 className="results-title defeat-title">THE OCEAN FALLS</h2>
          <p className="results-subtitle">The Abyss has claimed the Core.</p>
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
          <div className={`results-score-value ${isNewBest ? 'new-best-score' : ''}`}>
            {score.toLocaleString()}
          </div>
          {isNewBest && <div className="results-new-best">🏆 NEW PERSONAL BEST!</div>}
        </div>

        {/* Stats grid */}
        <div className="results-stats-grid">
          <ResultStat
            icon="🌊" label="Waves Cleared"
            value={`${session.wavesCompleted || 0} / ${TOTAL_WAVES}`}
            color="#60a5fa"
          />
          <ResultStat
            icon="💀" label="Enemies Defeated"
            value={(session.enemiesDefeated || 0).toLocaleString()}
            color="#f87171"
          />
          <ResultStat
            icon="❤️" label="Core HP Left"
            value={`${session.oceanHpRemaining || 0}%`}
            color={hpPct > 30 ? '#22c55e' : '#ef4444'}
          />
          <ResultStat
            icon="🏆" label="Best Score"
            value={bestScore.toLocaleString()}
            color="#fbbf24"
          />
          <ResultStat
            icon="🎮" label="Games Played"
            value={stats.gamesPlayed}
            color="#c084fc"
          />
          <ResultStat
            icon="⭐" label="Victories"
            value={stats.gamesWon || 0}
            color="#4ade80"
          />
        </div>

        {/* Actions */}
        <div className="results-actions">
          <button className="results-btn results-btn-primary" onClick={onRestart}>
            <RotateCcw size={18} /> Try Again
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
