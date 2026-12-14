import { Play, Home, Shield } from 'lucide-react';
import { DIFFICULTY } from '../utils/constants.js';

export default function PauseScreen({ playerName, difficultyId, score, wave, onResume, onMenu }) {
  const diff = DIFFICULTY[difficultyId] || DIFFICULTY.NORMAL;

  return (
    <div className="overlay-screen pause-screen">
      <div className="pause-card">
        {/* Animated rings */}
        <div className="pause-rings">
          <div className="pause-ring pause-ring-1" />
          <div className="pause-ring pause-ring-2" />
          <div className="pause-ring pause-ring-3" />
          <div className="pause-icon-center">⏸</div>
        </div>

        <h2 className="pause-title">PAUSED</h2>
        <p className="pause-subtitle">The ocean holds its breath…</p>

        {/* Player info */}
        <div className="pause-player-row">
          <Shield size={14} style={{ color: diff.color }} />
          <span className="pause-player-name" style={{ color: diff.color }}>{playerName}</span>
          <span className="pause-diff">{diff.emoji} {diff.label}</span>
        </div>

        {/* Quick stats */}
        <div className="pause-stats">
          <div className="pause-stat">
            <div className="pause-stat-val">{score.toLocaleString()}</div>
            <div className="pause-stat-lbl">Score</div>
          </div>
          <div className="pause-stat-divider" />
          <div className="pause-stat">
            <div className="pause-stat-val">{wave}</div>
            <div className="pause-stat-lbl">Wave</div>
          </div>
        </div>

        <div className="pause-actions">
          <button className="overlay-btn primary-btn" onClick={onResume}>
            <Play size={18} /> Resume
          </button>
          <button className="overlay-btn secondary-btn" onClick={onMenu}>
            <Home size={18} /> Main Menu
          </button>
        </div>

        <div className="pause-hint">Press P or Escape to resume</div>
      </div>
    </div>
  );
}
