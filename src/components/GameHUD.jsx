import { Heart, Zap, Pause, Play, FastForward, Volume2, VolumeX, ChevronRight, Shield } from 'lucide-react';
import { OCEAN_TOWER_MAX_HP, TOTAL_WAVES, DIFFICULTY } from '../utils/constants.js';

export default function GameHUD({
  playerName, difficultyId,
  wave, oceanHp, coins, enemyCount, score,
  speed, paused, settings,
  waveInfo,
  onPause, onSpeed, onToggleSound,
  onSkipCountdown,
}) {
  const hpPct   = (oceanHp / OCEAN_TOWER_MAX_HP) * 100;
  const hpColor = hpPct > 60 ? '#22c55e' : hpPct > 30 ? '#f59e0b' : '#ef4444';
  const diff    = DIFFICULTY[difficultyId] || DIFFICULTY.NORMAL;

  // Wave state helpers
  const isCounting  = waveInfo?.state === 'COUNTDOWN';
  const isAllDone   = waveInfo?.state === 'ALL_DONE';
  const waveDisplay = waveInfo?.current ?? wave;
  const countdown   = waveInfo?.countdown ?? 0;
  const waveLabel   = waveInfo?.label ?? '';

  return (
    <div className="hud">
      {/* ── LEFT: HP + Coins ── */}
      <div className="hud-left">
        {/* Ocean Core HP */}
        <div className="hud-hp-block">
          <div className="hud-block-label">
            <Heart size={12} style={{ color: hpColor }} />
            <span>OCEAN CORE</span>
          </div>
          <div className="hud-hp-bar-track">
            <div
              className="hud-hp-bar-fill"
              style={{
                width: `${hpPct}%`,
                background: `linear-gradient(90deg, ${hpColor}cc, ${hpColor})`,
                boxShadow: `0 0 8px ${hpColor}66`,
              }}
            />
            {/* HP segments */}
            {[25, 50, 75].map(p => (
              <div key={p} className="hud-hp-segment" style={{ left: `${p}%` }} />
            ))}
          </div>
          <div className="hud-hp-value" style={{ color: hpColor }}>
            {oceanHp} <span className="hud-hp-sep">/</span> {OCEAN_TOWER_MAX_HP}
          </div>
        </div>

        {/* Coins */}
        <div className="hud-coin-block">
          <div className="hud-block-label">
            <span>💰</span><span>COINS</span>
          </div>
          <div className="hud-coin-value">{coins}</div>
        </div>

        {/* Score */}
        <div className="hud-score-block">
          <div className="hud-block-label"><span>⭐</span><span>SCORE</span></div>
          <div className="hud-score-value">{score.toLocaleString()}</div>
        </div>
      </div>

      {/* ── CENTER: Wave ── */}
      <div className="hud-center">
        {isCounting ? (
          <div className="hud-countdown-block">
            <div className="hud-wave-next">
              {waveDisplay === 1 ? 'FIRST WAVE' : `WAVE ${waveDisplay}`}
            </div>
            <div className="hud-countdown-num">{countdown}</div>
            <div className="hud-countdown-label">seconds</div>
            {waveDisplay > 1 && (
              <button className="hud-skip-btn" onClick={onSkipCountdown}>
                Skip <ChevronRight size={11} />
              </button>
            )}
          </div>
        ) : isAllDone ? (
          <div className="hud-wave-complete">✓ All Waves Clear!</div>
        ) : (
          <div className="hud-wave-block">
            <div className="hud-wave-progress">
              {Array.from({ length: TOTAL_WAVES }, (_, i) => (
                <div
                  key={i}
                  className={`hud-wave-pip ${i < (waveDisplay - 1) ? 'done' : i === (waveDisplay - 1) ? 'active' : ''}`}
                />
              ))}
            </div>
            <div className="hud-wave-label">WAVE {waveDisplay} / {TOTAL_WAVES}</div>
            {waveLabel && <div className="hud-wave-name">{waveLabel}</div>}
          </div>
        )}
      </div>

      {/* ── RIGHT: Player + Controls ── */}
      <div className="hud-right">
        {/* Enemies */}
        <div className="hud-enemies-block">
          <div className="hud-block-label"><span>⚔️</span><span>ENEMIES</span></div>
          <div className="hud-enemies-value">{enemyCount}</div>
        </div>

        {/* Player name + difficulty badge */}
        <div className="hud-player-block">
          <Shield size={12} style={{ color: diff.color }} />
          <div className="hud-player-name" style={{ color: diff.color }}>
            {playerName}
          </div>
          <div className="hud-diff-badge" style={{ background: diff.glowColor, borderColor: diff.color }}>
            {diff.emoji}
          </div>
        </div>

        {/* Controls */}
        <div className="hud-controls">
          <button
            className={`hud-ctrl-btn ${speed === 2 ? 'active' : ''}`}
            onClick={() => onSpeed(speed === 1 ? 2 : 1)}
            title="Toggle speed"
          >
            {speed === 2 ? <FastForward size={14} /> : <Zap size={14} />}
            <span>{speed}×</span>
          </button>
          <button className={`hud-ctrl-btn ${paused ? 'active' : ''}`} onClick={onPause}>
            {paused ? <Play size={14} /> : <Pause size={14} />}
          </button>
          <button className="hud-ctrl-btn" onClick={onToggleSound}>
            {settings.soundEnabled ? <Volume2 size={14} /> : <VolumeX size={14} />}
          </button>
        </div>
      </div>
    </div>
  );
}
