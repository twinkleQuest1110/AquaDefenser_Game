import { useState, useEffect, useRef } from 'react';
import { ChevronRight, Shield } from 'lucide-react';
import { audioEngine } from '../utils/audio.js';

export default function WelcomeScreen({ savedName, onContinue }) {
  const [name,    setName]    = useState(savedName || '');
  const [error,   setError]   = useState('');
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef(null);
  const animRef   = useRef(null);
  const inputRef  = useRef(null);

  // Entrance animation
  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 50);
    return () => clearTimeout(t);
  }, []);

  // Focus input
  useEffect(() => {
    if (mounted) setTimeout(() => inputRef.current?.focus(), 400);
  }, [mounted]);

  // Animated canvas background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let last   = performance.now();
    let time   = 0;

    const bubbles = Array.from({ length: 70 }, () => ({
      x:     Math.random() * canvas.width,
      y:     Math.random() * canvas.height,
      r:     Math.random() * 6 + 1,
      speed: Math.random() * 30 + 12,
      drift: (Math.random() - 0.5) * 15,
      alpha: Math.random() * 0.35 + 0.05,
      pulse: Math.random() * Math.PI * 2,
    }));

    const particles = Array.from({ length: 40 }, () => ({
      x:     Math.random() * canvas.width,
      y:     Math.random() * canvas.height,
      r:     Math.random() * 2.5 + 0.5,
      vx:    (Math.random() - 0.5) * 8,
      vy:    (Math.random() - 0.5) * 8,
      alpha: Math.random() * 0.5 + 0.1,
      hue:   180 + Math.random() * 40,
    }));

    const draw = (now) => {
      const dt = Math.min((now - last) / 1000, 0.08);
      last = now;
      time += dt;
      const W = canvas.width;
      const H = canvas.height;

      // Background
      const bg = ctx.createRadialGradient(W * 0.5, H * 0.4, 0, W * 0.5, H * 0.5, W * 0.8);
      bg.addColorStop(0,   '#021f3d');
      bg.addColorStop(0.4, '#011628');
      bg.addColorStop(1,   '#010c18');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Light rays from top
      for (let i = 0; i < 5; i++) {
        const cx    = W * 0.3 + i * W * 0.1 + Math.sin(time * 0.2 + i) * 30;
        const alpha = 0.03 + Math.sin(time * 0.5 + i * 0.8) * 0.015;
        const grd   = ctx.createLinearGradient(cx, 0, cx + 60, H);
        grd.addColorStop(0, `rgba(0,180,255,${alpha * 2})`);
        grd.addColorStop(1, `rgba(0,80,180,0)`);
        ctx.fillStyle = grd;
        ctx.beginPath();
        ctx.moveTo(cx - 30, 0);
        ctx.lineTo(cx + 30, 0);
        ctx.lineTo(cx + 100, H);
        ctx.lineTo(cx - 100, H);
        ctx.closePath();
        ctx.fill();
      }

      // Caustic ripples
      for (let i = 0; i < 4; i++) {
        const cx = (Math.sin(time * 0.18 + i * 1.4) * 0.4 + 0.5) * W;
        const cy = (Math.cos(time * 0.12 + i * 1.1) * 0.3 + 0.4) * H;
        const r  = 100 + Math.sin(time + i) * 40;
        const g  = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, 'rgba(0,160,255,0.05)');
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      }

      // Floating glow particles
      for (const p of particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
        if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;
        const pAlpha = p.alpha * (0.6 + Math.sin(time * 1.5 + p.pulse || 0) * 0.4);
        ctx.globalAlpha = pAlpha;
        const pg = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 3);
        pg.addColorStop(0, `hsl(${p.hue},100%,70%)`);
        pg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = pg;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 3, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Bubbles
      for (const b of bubbles) {
        b.y -= b.speed * dt;
        b.x += b.drift * dt * 0.3;
        if (b.y + b.r < 0) {
          b.y = H + b.r;
          b.x = Math.random() * W;
        }
        const ba = b.alpha * (0.7 + Math.sin(time + b.pulse) * 0.3);
        ctx.globalAlpha = ba;
        ctx.strokeStyle = `rgba(120,220,255,0.7)`;
        ctx.lineWidth   = 1;
        ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = `rgba(100,200,255,0.06)`;
        ctx.fill();
        // Shine
        ctx.fillStyle = `rgba(255,255,255,0.3)`;
        ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.25, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Coral silhouettes
      for (let c = 0; c < 16; c++) {
        const cx   = (c / 16) * W + W / 32;
        const h    = 50 + Math.sin(c * 1.7) * 35;
        const sway = Math.sin(time * 0.5 + c * 0.6) * 4;
        ctx.strokeStyle = `rgba(0,${80 + c * 8},${130 + c * 5},0.25)`;
        ctx.lineWidth = 2.5;
        ctx.lineCap   = 'round';
        ctx.beginPath();
        ctx.moveTo(cx + sway, H);
        ctx.lineTo(cx + sway, H - h);
        ctx.stroke();
        for (let b = 0; b < 2; b++) {
          const ang = -0.4 + b * 0.8;
          ctx.beginPath();
          ctx.moveTo(cx + sway, H - h + b * 18);
          ctx.lineTo(cx + sway + Math.cos(ang) * 12, H - h + b * 18 - 8);
          ctx.stroke();
        }
      }

      animRef.current = requestAnimationFrame(draw);
    };

    animRef.current = requestAnimationFrame(draw);
    return () => { if (animRef.current) cancelAnimationFrame(animRef.current); };
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError('Please enter your guardian name!');
      inputRef.current?.focus();
      return;
    }
    if (trimmed.length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (trimmed.length > 20) {
      setError('Name must be 20 characters or fewer.');
      return;
    }
    setError('');
    audioEngine.resume();
    audioEngine.playConfirm();
    onContinue(trimmed);
  };

  const handleChange = (e) => {
    setName(e.target.value);
    if (error) setError('');
  };

  return (
    <div className="welcome-screen">
      <canvas ref={canvasRef} width={1400} height={900} className="welcome-canvas" />

      <div className={`welcome-content ${mounted ? 'welcome-mounted' : ''}`}>
        {/* Logo / branding */}
        <div className="welcome-brand">
          <div className="welcome-game-label">🌊 UNDERWATER TOWER DEFENSE</div>
          <h1 className="welcome-title">
            <span className="welcome-title-aqua">AQUA</span>
            <span className="welcome-title-guardians">GUARDIANS</span>
          </h1>
          <div className="welcome-tagline">Defend the Heart of the Ocean</div>
        </div>

        {/* Divider */}
        <div className="welcome-divider">
          <span className="welcome-divider-line" />
          <Shield size={18} className="welcome-divider-icon" />
          <span className="welcome-divider-line" />
        </div>

        {/* Name form */}
        <div className="welcome-form-block">
          <div className="welcome-greeting">Welcome, Guardian!</div>
          <p className="welcome-prompt">
            {savedName
              ? 'Your name is on record. Continue or change it below.'
              : 'Enter your name to begin your mission.'}
          </p>

          <form onSubmit={handleSubmit} className="welcome-form">
            <div className="welcome-input-wrap">
              <input
                ref={inputRef}
                type="text"
                value={name}
                onChange={handleChange}
                placeholder="Enter your guardian name…"
                maxLength={20}
                className={`welcome-input ${error ? 'welcome-input-error' : ''}`}
                autoComplete="off"
                spellCheck={false}
              />
              <div className="welcome-input-glow" />
            </div>
            {error && <div className="welcome-error">{error}</div>}

            <button type="submit" className="welcome-continue-btn">
              <span>Continue</span>
              <ChevronRight size={20} />
            </button>
          </form>
        </div>

        <div className="welcome-footer">Press Enter to continue</div>
      </div>
    </div>
  );
}
