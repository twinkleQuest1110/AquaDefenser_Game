import { useEffect, useRef, useState } from 'react';
import { Play, BookOpen, Settings, Trophy, User, Swords, Star } from 'lucide-react';
import { getStats } from '../utils/storage.js';
import { DIFFICULTY } from '../utils/constants.js';

export default function MainMenu({
  playerName, bestScore, difficultyId,
  onPlay, onInstructions, onSettings, onChangePlayer,
}) {
  const canvasRef  = useRef(null);
  const animRef    = useRef(null);
  const stats      = getStats();
  const diff       = DIFFICULTY[difficultyId] || DIFFICULTY.NORMAL;
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 40);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let last = performance.now(), time = 0;

    const bubbles = Array.from({ length: 55 }, () => ({
      x: Math.random() * canvas.width, y: Math.random() * canvas.height,
      r: Math.random() * 5 + 1, speed: Math.random() * 25 + 10,
      drift: (Math.random() - 0.5) * 10, alpha: Math.random() * 0.3 + 0.05,
    }));

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now; time += dt;
      const W = canvas.width, H = canvas.height;

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, '#010c1a');
      bg.addColorStop(0.5, '#021830');
      bg.addColorStop(1, '#010c1a');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      // Light rays
      for (let i = 0; i < 7; i++) {
        const cx = (Math.sin(time * 0.14 + i * 0.9) * 0.5 + 0.5) * W;
        const r  = ctx.createRadialGradient(cx, 0, 0, cx, H * 0.6, H * 0.75);
        r.addColorStop(0, 'rgba(0,170,255,0.035)');
        r.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = r; ctx.fillRect(0, 0, W, H);
      }

      // Coral bottom
      for (let c = 0; c < 14; c++) {
        const cx = (c / 14) * W + W / 28;
        const h  = 55 + Math.sin(c * 2.1) * 38;
        const sw = Math.sin(time * 0.6 + c) * 3;
        ctx.strokeStyle = `rgba(0,${90 + c * 9},${140 + c * 5},0.28)`;
        ctx.lineWidth = 2.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(cx + sw, H); ctx.lineTo(cx + sw, H - h); ctx.stroke();
        for (let b = 0; b < 3; b++) {
          const a = (b / 3) * Math.PI * 2;
          ctx.beginPath();
          ctx.moveTo(cx + sw, H - h + b * 14);
          ctx.lineTo(cx + sw + Math.cos(a) * 13, H - h + b * 14 + Math.sin(a) * 9);
          ctx.stroke();
        }
      }

      // Floor
      const fl = ctx.createLinearGradient(0, H - 35, 0, H);
      fl.addColorStop(0, 'rgba(0,30,70,0)');
      fl.addColorStop(1, 'rgba(0,15,45,0.85)');
      ctx.fillStyle = fl; ctx.fillRect(0, H - 35, W, 35);

      // Bubbles
      for (const b of bubbles) {
        b.y -= b.speed * dt; b.x += b.drift * dt;
        if (b.y + b.r < 0) { b.y = H + b.r; b.x = Math.random() * W; }
        ctx.globalAlpha = b.alpha;
        ctx.strokeStyle = 'rgba(150,220,255,0.75)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = 'rgba(140,210,255,0.07)'; ctx.fill();
      }
      ctx.globalAlpha = 1;
      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  // Guardian icon cycles through emojis by name hash
  const guardianEmojis = ['🧜', '🐬', '🦭', '🐠', '🦈', '🐙', '🦑'];
  const guardianEmoji  = guardianEmojis[(playerName || 'A').charCodeAt(0) % guardianEmojis.length];

  return (
    <div className="menu-screen">
      <canvas ref={canvasRef} width={1400} height={900} className="menu-canvas" />

      <div className={`menu-layout ${mounted ? 'menu-mounted' : ''}`}>

        {/* ── Left Panel: Branding ── */}
        <div className="menu-brand-panel">
          <div className="menu-game-label">🌊 UNDERWATER TOWER DEFENSE</div>
          <h1 className="menu-title">
            <span className="menu-title-aqua">AQUA</span>
            <br />
            <span className="menu-title-guardians">GUARDIANS</span>
          </h1>
          <div className="menu-tagline">Defend the Heart of the Ocean</div>

          {/* Animated crystal */}
          <div className="menu-crystal-wrap">
            <div className="menu-crystal-ring ring-1" />
            <div className="menu-crystal-ring ring-2" />
            <div className="menu-crystal-ring ring-3" />
            <div className="menu-crystal">💎</div>
          </div>
        </div>

        {/* ── Right Panel: Player Card + Buttons ── */}
        <div className="menu-right-panel">

          {/* Player card */}
          <div className="menu-player-card">
            <div className="menu-player-avatar">{guardianEmoji}</div>
            <div className="menu-player-info">
              <div className="menu-player-welcome">Welcome back,</div>
              <div className="menu-player-name">{playerName}</div>
              <div className="menu-player-diff" style={{ color: diff.color }}>
                {diff.emoji} {diff.label} Mode
              </div>
            </div>
          </div>

          {/* Stats row */}
          <div className="menu-stats-row">
            <div className="menu-stat-chip">
              <Trophy size={14} className="menu-stat-icon gold" />
              <div className="menu-stat-val">{bestScore.toLocaleString()}</div>
              <div className="menu-stat-lbl">Best Score</div>
            </div>
            <div className="menu-stat-chip">
              <Swords size={14} className="menu-stat-icon cyan" />
              <div className="menu-stat-val">{stats.gamesPlayed}</div>
              <div className="menu-stat-lbl">Games</div>
            </div>
            <div className="menu-stat-chip">
              <Star size={14} className="menu-stat-icon green" />
              <div className="menu-stat-val">{stats.gamesWon || 0}</div>
              <div className="menu-stat-lbl">Victories</div>
            </div>
          </div>

          {/* Buttons */}
          <div className="menu-buttons">
            <button className="menu-btn menu-btn-primary" onClick={onPlay}>
              <Play size={20} />
              <span>Play Game</span>
            </button>
            <div className="menu-btn-row">
              <button className="menu-btn menu-btn-secondary" onClick={onInstructions}>
                <BookOpen size={16} /> How to Play
              </button>
              <button className="menu-btn menu-btn-secondary" onClick={onSettings}>
                <Settings size={16} /> Settings
              </button>
            </div>
            <button className="menu-btn menu-btn-ghost" onClick={onChangePlayer}>
              <User size={16} /> Change Guardian
            </button>
          </div>

          <div className="menu-version">Aqua Guardians v2.0 · B.Tech Project</div>
        </div>

      </div>
    </div>
  );
}
