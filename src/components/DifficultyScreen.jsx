import { useState } from 'react';
import { Swords, ArrowLeft, ChevronRight, Shield } from 'lucide-react';
import { DIFFICULTY } from '../utils/constants.js';
import { audioEngine } from '../utils/audio.js';

const DIFF_LIST = Object.values(DIFFICULTY);

const DIFF_DETAILS = {
  EASY: {
    perks: ['Enemies have 35% less HP', 'Enemies move 25% slower', '30% more coin rewards', 'Start with 280 coins'],
    flavor: 'The tides are calm. Build your defenses at your own pace.',
  },
  NORMAL: {
    perks: ['Standard enemy HP and speed', 'Balanced coin economy', '200 starting coins', 'The intended experience'],
    flavor: 'The ocean is restless. Only a true Guardian can hold the line.',
  },
  HARD: {
    perks: ['Enemies have 60% more HP', 'Enemies move 35% faster', '20% fewer coins earned', 'Start with only 150 coins'],
    flavor: 'The Abyss surges with fury. For veterans of the deep.',
  },
};

export default function DifficultyScreen({ playerName, currentDiff, onSelect, onBack }) {
  const [hovered, setHovered] = useState(null);
  const display = hovered || currentDiff;
  const details = DIFF_DETAILS[display] || DIFF_DETAILS.NORMAL;
  const diff    = DIFFICULTY[display]   || DIFFICULTY.NORMAL;

  return (
    <div className="difficulty-screen">
      <div className="difficulty-bg" />

      <div className="difficulty-content">
        {/* Header */}
        <div className="difficulty-header">
          <button className="back-btn" onClick={onBack}>
            <ArrowLeft size={16} /> Back
          </button>
          <div className="difficulty-title-block">
            <Shield size={22} className="diff-title-icon" />
            <h2 className="difficulty-title">SELECT DIFFICULTY</h2>
          </div>
          <div className="difficulty-subtitle">
            Choose your challenge, <span style={{ color: '#00e5ff' }}>{playerName}</span>
          </div>
        </div>

        <div className="difficulty-main">
          {/* Cards */}
          <div className="difficulty-cards">
            {DIFF_LIST.map((d) => {
              const isActive  = currentDiff === d.id;
              const isHovered = hovered === d.id;
              return (
                <button
                  key={d.id}
                  className={`diff-card ${isActive ? 'diff-card-active' : ''} ${isHovered ? 'diff-card-hover' : ''}`}
                  style={{ '--diff-color': d.color, '--diff-glow': d.glowColor }}
                  onMouseEnter={() => setHovered(d.id)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => { audioEngine.playClick(); onSelect(d.id); }}
                >
                  <div className="diff-card-emoji">{d.emoji}</div>
                  <div className="diff-card-label">{d.label}</div>
                  <div className="diff-card-desc">{d.description}</div>
                  {isActive && <div className="diff-card-badge">Selected</div>}
                </button>
              );
            })}
          </div>

          {/* Detail panel */}
          <div className="difficulty-detail" style={{ '--diff-color': diff.color }}>
            <div className="diff-detail-title">
              {diff.emoji} {diff.label}
            </div>
            <p className="diff-detail-flavor">{details.flavor}</p>
            <ul className="diff-detail-perks">
              {details.perks.map((p, i) => (
                <li key={i} className="diff-detail-perk">
                  <span className="diff-perk-dot" style={{ background: diff.color }} />
                  {p}
                </li>
              ))}
            </ul>
            <button
              className="diff-start-btn"
              style={{ '--diff-color': diff.color, '--diff-glow': diff.glowColor }}
              onClick={() => { audioEngine.resume(); audioEngine.playConfirm(); onSelect(currentDiff); }}
            >
              <Swords size={20} />
              Start Battle
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
