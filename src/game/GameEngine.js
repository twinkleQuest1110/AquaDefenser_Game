// ============================================================
//  AQUA GUARDIANS – Game Engine v2 (canvas + audio + touch)
// ============================================================
import {
  CANVAS_WIDTH, CANVAS_HEIGHT, CELL_SIZE, COLS, ROWS,
  PATH_SET, TOWER_TILE, PATHS, OCEAN_TOWER_MAX_HP,
  STARTING_COINS, TOWER_TYPES, MAX_BUBBLES,
} from '../utils/constants.js';
import { hexAlpha, randFloat, randInt, nextId } from '../utils/helpers.js';
import { Tower }            from './Tower.js';
import { WaveManager, WAVE_STATE } from './WaveManager.js';
import { CollisionManager } from './CollisionManager.js';
import { audioEngine }      from '../utils/audio.js';

// ── roundRect polyfill ────────────────────────────────────────
function rrect(ctx, x, y, w, h, r) {
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(x, y, w, h, r);
    return;
  }
  r = Math.min(r, w / 2, h / 2);
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y,     x + w, y + r,     r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x,     y + h, x,     y + h - r, r);
  ctx.lineTo(x,     y + r);
  ctx.arcTo(x,     y,     x + r, y,         r);
  ctx.closePath();
}

// ── Internal classes ──────────────────────────────────────────
class Particle {
  constructor(x, y, color, type) {
    this.id = nextId(); this.x = x; this.y = y;
    this.color = color; this.type = type; this.life = 1;
    this.vx    = randFloat(-65, 65);
    this.vy    = randFloat(-85, -18);
    this.size  = type === 'death' ? randFloat(3, 8) : randFloat(2, 5);
    this.decay = type === 'death' ? randFloat(0.75, 1.15) : randFloat(1.4, 2.4);
  }
  update(dt) {
    this.x += this.vx * dt; this.y += this.vy * dt;
    this.vy += 55 * dt; this.life -= this.decay * dt;
  }
  get dead() { return this.life <= 0; }
}

class ChainBolt {
  constructor(x1, y1, x2, y2, color) {
    this.x1 = x1; this.y1 = y1; this.x2 = x2; this.y2 = y2;
    this.color = color; this.life = 1;
  }
  update(dt) { this.life -= dt * 6; }
  get dead()  { return this.life <= 0; }
}

class SplashFX {
  constructor(x, y, color, radius) {
    this.x = x; this.y = y; this.color = color;
    this.maxRadius = radius; this.radius = 0; this.life = 1;
  }
  update(dt) { this.radius += this.maxRadius * dt * 3; this.life -= dt * 3; }
  get dead()  { return this.life <= 0; }
}

class Bubble {
  constructor() { this.reset(); }
  reset() {
    this.x     = randFloat(0, CANVAS_WIDTH);
    this.y     = randFloat(CANVAS_HEIGHT * 0.3, CANVAS_HEIGHT);
    this.r     = randFloat(2, 7);
    this.speed = randFloat(14, 42);
    this.alpha = randFloat(0.08, 0.38);
    this.drift = randFloat(-8, 8);
    this.phase = randFloat(0, Math.PI * 2);
  }
  update(dt) {
    this.y -= this.speed * dt;
    this.x += this.drift * dt * 0.4;
    if (this.y + this.r < 0) this.reset();
  }
}

class FloatingText {
  constructor(x, y, text, color = '#fbbf24') {
    this.x = x; this.y = y; this.text = text; this.color = color;
    this.vy = -52; this.life = 1;
  }
  update(dt) { this.y += this.vy * dt; this.life -= dt * 1.4; }
  get dead()  { return this.life <= 0; }
}

// ── throttle helper (for shot sounds) ────────────────────────
function makeThrottle(minGapMs) {
  let lastT = 0;
  return () => {
    const now = Date.now();
    if (now - lastT >= minGapMs) { lastT = now; return true; }
    return false;
  };
}

// ═══════════════════════════════════════════════════════════════
export class GameEngine {
  constructor(canvas, callbacks, options = {}) {
    this.canvas = canvas;
    this.ctx    = canvas.getContext('2d');
    this.cb     = callbacks || {};

    this.diffMults   = options.difficultyMults || { hpMult: 1, speedMult: 1, rewardMult: 1 };
    const startCoins = options.startCoins      || STARTING_COINS;

    this.towers        = [];
    this.enemies       = [];
    this.projectiles   = [];
    this.particles     = [];
    this.chainBolts    = [];
    this.splashFXs     = [];
    this.floatingTexts = [];
    this.bubbles = Array.from({ length: MAX_BUBBLES }, () => new Bubble());

    this.coins    = startCoins;
    this.oceanHp  = OCEAN_TOWER_MAX_HP;
    this.score    = 0;
    this.paused   = false;
    this.speed    = 1;
    this.gameTime = 0;
    this.enemiesDefeatedCount = 0;

    this.waveManager = new WaveManager(this.diffMults);

    this.placingType   = null;
    this.selectedTower = null;
    this.hoverCell     = null;

    this.decorations = this._generateDecorations();

    this._rafHandle    = null;
    this._lastTime     = null;
    this.oceanTowerAnim = 0;
    this.oceanTowerHit  = 0;
    this._victoryFired  = false;
    this._gameOverFired = false;

    // Audio throttles — prevent audio spam at high fire rates
    this._shootThrottle = {
      CORAL_SHOOTER:    makeThrottle(80),
      BUBBLE_BLASTER:   makeThrottle(120),
      ELECTRIC_TURRET:  makeThrottle(90),
      HARPOON_LAUNCHER: makeThrottle(150),
    };
    this._hitThrottle  = makeThrottle(60);
    this._coinThrottle = makeThrottle(120);
  }

  // ── Public API ───────────────────────────────────────────────

  start() {
    // Resume audio context — this is called after a user gesture
    audioEngine.resume();
    this._lastTime = performance.now();
    this._rafHandle = requestAnimationFrame(this._loop.bind(this));
  }

  stop() {
    if (this._rafHandle) cancelAnimationFrame(this._rafHandle);
  }

  setPaused(val)       { this.paused = val; }
  setSpeed(val)        { this.speed  = val; }
  setSoundEnabled(val) { audioEngine.setEnabled(val); }

  beginPlacing(typeId) {
    this.placingType   = typeId;
    this.selectedTower = null;
  }
  cancelPlacing() { this.placingType = null; }

  handleClick(px, py) {
    const col = Math.floor(px / CELL_SIZE);
    const row = Math.floor(py / CELL_SIZE);
    if (this.placingType) { this._tryPlaceTower(col, row); return; }
    const clicked = this.towers.find(t => t.col === col && t.row === row);
    if (clicked) {
      this.selectedTower = clicked === this.selectedTower ? null : clicked;
      return;
    }
    this.selectedTower = null;
  }

  handleHover(px, py) {
    this.hoverCell = {
      col: Math.floor(px / CELL_SIZE),
      row: Math.floor(py / CELL_SIZE),
    };
  }

  upgradeTower(towerId) {
    const tower = this.towers.find(t => t.id === towerId);
    if (!tower) return false;
    const cost = tower.nextUpgradeCost;
    if (cost === null || this.coins < cost) return false;
    this.coins -= cost;
    tower.upgrade();
    audioEngine.playUpgrade();
    this._emit('onCoinsChange', this.coins);
    return true;
  }

  sellTower(towerId) {
    const idx = this.towers.findIndex(t => t.id === towerId);
    if (idx === -1) return 0;
    const tower = this.towers[idx];
    const val   = tower.sellValue;
    this.towers.splice(idx, 1);
    this.coins += val;
    if (this.selectedTower?.id === towerId) this.selectedTower = null;
    audioEngine.playCoin();
    this._emit('onCoinsChange', this.coins);
    return val;
  }

  skipCountdown() { this.waveManager.skipCountdown(); }

  // ── Game loop ────────────────────────────────────────────────

  _loop(now) {
    const rawDt = Math.min((now - this._lastTime) / 1000, 0.1);
    this._lastTime = now;
    const dt = this.paused ? 0 : rawDt * this.speed;
    this._update(dt);
    this._render();
    this._rafHandle = requestAnimationFrame(this._loop.bind(this));
  }

  _update(dt) {
    if (dt === 0) return;

    this.gameTime       += dt;
    this.oceanTowerAnim += dt;
    this.oceanTowerHit   = Math.max(0, this.oceanTowerHit - dt);

    // ── Wave manager ────────────────────────────────────────
    const newEnemies = this.waveManager.update(dt, this.enemies);
    if (newEnemies.length) {
      this.enemies.push(...newEnemies);
      this._emit('onWaveChange', this.waveManager.displayWave);
    }

    // Auto-advance COMPLETE → COUNTDOWN, award bonus first
    if (this.waveManager.state === WAVE_STATE.COMPLETE) {
      if (!this.waveManager._rewardGiven) {
        this.waveManager._rewardGiven = true;
        this.coins += this.waveManager.waveReward;
        this.score += this.waveManager.waveReward;
        this._emit('onCoinsChange', this.coins);
        this._emit('onScoreChange', this.score);
        this.floatingTexts.push(new FloatingText(
          CANVAS_WIDTH / 2, CANVAS_HEIGHT / 2 - 60,
          `Wave Bonus +${this.waveManager.waveReward}`, '#22c55e'
        ));
        audioEngine.playWaveComplete();
      }
      this.waveManager.startNextWave();
      audioEngine.playWaveStart();
    }

    // Victory check
    if (this.waveManager.isComplete && this.enemies.every(e => e.dead || e.reachedEnd)) {
      if (!this._victoryFired) {
        this._victoryFired = true;
        audioEngine.playVictory();
        this._emit('onVictory', this.score);
      }
      return;
    }

    // ── Enemies ─────────────────────────────────────────────
    for (const e of this.enemies) {
      e.update(dt);
      if (e.reachedEnd && !e._counted) {
        e._counted         = true;
        this.oceanHp       = Math.max(0, this.oceanHp - e.damage);
        this.oceanTowerHit = 0.4;
        audioEngine.playCoreHit();
        this._emit('onHpChange', this.oceanHp);
        if (this.oceanHp <= 0 && !this._gameOverFired) {
          this._gameOverFired = true;
          audioEngine.playGameOver();
          this._emit('onGameOver', this.score);
        }
      }
    }
    this.enemies = this.enemies.filter(e => !(e.dead && e.dyingTimer >= e.dyingDuration));

    // ── Towers fire ─────────────────────────────────────────
    for (const tower of this.towers) {
      const proj = tower.update(dt, this.enemies);
      if (proj) {
        this.projectiles.push(proj);
        const thr = this._shootThrottle[tower.type];
        if (thr && thr()) {
          switch (tower.type) {
            case 'CORAL_SHOOTER':    audioEngine.playCoral();    break;
            case 'BUBBLE_BLASTER':   audioEngine.playBubble();   break;
            case 'ELECTRIC_TURRET':  audioEngine.playElectric(); break;
            case 'HARPOON_LAUNCHER': audioEngine.playHarpoon();  break;
          }
        }
      }
    }

    // ── Projectiles ─────────────────────────────────────────
    for (const p of this.projectiles) p.update(dt, this.enemies);

    // ── Collision ───────────────────────────────────────────
    const { coinsEarned, enemiesKilled, particleEvents } =
      CollisionManager.process(this.projectiles, this.enemies);

    if (coinsEarned > 0) {
      this.coins += coinsEarned;
      this.score += coinsEarned;
      this.enemiesDefeatedCount += enemiesKilled;
      this._emit('onCoinsChange', this.coins);
      this._emit('onScoreChange', this.score);
      if (this._coinThrottle()) audioEngine.playCoin();
    }

    // ── Particle events ─────────────────────────────────────
    for (const ev of particleEvents) {
      if (ev.type === 'hit') {
        for (let i = 0; i < 4; i++) this.particles.push(new Particle(ev.x, ev.y, ev.color, 'hit'));
        if (this._hitThrottle()) audioEngine.playHit();
      }
      if (ev.type === 'death') {
        for (let i = 0; i < 10; i++) this.particles.push(new Particle(ev.x, ev.y, ev.color, 'death'));
        // Capture reward before enemy is filtered — search by proximity
        const dying = this.enemies.find(e => Math.abs(e.x - ev.x) < 3 && Math.abs(e.y - ev.y) < 3);
        const rwd   = dying?.reward;
        if (rwd) this.floatingTexts.push(new FloatingText(ev.x, ev.y - 20, `+${rwd}`, '#fbbf24'));
        if (dying?.isBoss) audioEngine.playBossDeath();
        else audioEngine.playEnemyDeath();
      }
      if (ev.type === 'splash') {
        this.splashFXs.push(new SplashFX(ev.x, ev.y, ev.color, ev.radius));
        audioEngine.playSplash();
      }
      if (ev.type === 'chain') {
        this.chainBolts.push(new ChainBolt(ev.x, ev.y, ev.x2, ev.y2, ev.color));
      }
    }

    // Reset wave reward flag
    if (this.waveManager.state === WAVE_STATE.COUNTDOWN) {
      this.waveManager._rewardGiven = false;
    }

    // ── Cleanup ─────────────────────────────────────────────
    this.projectiles   = this.projectiles.filter(p => !p._processed && !p.dead);
    for (const p of this.particles)    p.update(dt);
    for (const b of this.chainBolts)   b.update(dt);
    for (const s of this.splashFXs)    s.update(dt);
    for (const f of this.floatingTexts) f.update(dt);
    for (const b of this.bubbles)      b.update(dt);
    this.particles     = this.particles.filter(p => !p.dead);
    this.chainBolts    = this.chainBolts.filter(b => !b.dead);
    this.splashFXs     = this.splashFXs.filter(s => !s.dead);
    this.floatingTexts = this.floatingTexts.filter(f => !f.dead);
  }

  // ── Rendering ────────────────────────────────────────────────

  _render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    this._drawBackground(ctx);
    this._drawDecorations(ctx);
    this._drawGrid(ctx);
    this._drawPaths(ctx);
    this._drawPlacementPreview(ctx);
    this._drawTowers(ctx);
    this._drawSplashFX(ctx);
    this._drawChainBolts(ctx);
    this._drawProjectiles(ctx);
    this._drawEnemies(ctx);
    this._drawParticles(ctx);
    this._drawBubbles(ctx);
    this._drawFloatingTexts(ctx);
    this._drawOceanTower(ctx);
    this._drawWaveCountdown(ctx);
  }

  _drawBackground(ctx) {
    const W = CANVAS_WIDTH, H = CANVAS_HEIGHT, t = this.gameTime;
    const grd = ctx.createLinearGradient(0, 0, 0, H);
    grd.addColorStop(0,   '#020c1c');
    grd.addColorStop(0.4, '#051a35');
    grd.addColorStop(0.8, '#03111f');
    grd.addColorStop(1,   '#020b15');
    ctx.fillStyle = grd;
    ctx.fillRect(0, 0, W, H);
    // Light shafts
    ctx.save();
    for (let i = 0; i < 6; i++) {
      const cx = (Math.sin(t * 0.3 + i * 1.1) * 0.5 + 0.5) * W;
      const cy = (Math.cos(t * 0.2 + i * 0.8) * 0.5 + 0.5) * H * 0.5;
      const r  = 80 + Math.sin(t + i) * 30;
      const g  = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      g.addColorStop(0, 'rgba(0,180,255,0.04)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  _drawGrid(ctx) {
    ctx.strokeStyle = 'rgba(0,180,255,0.04)';
    ctx.lineWidth   = 0.5;
    for (let c = 0; c <= COLS; c++) {
      ctx.beginPath(); ctx.moveTo(c * CELL_SIZE, 0); ctx.lineTo(c * CELL_SIZE, CANVAS_HEIGHT); ctx.stroke();
    }
    for (let r = 0; r <= ROWS; r++) {
      ctx.beginPath(); ctx.moveTo(0, r * CELL_SIZE); ctx.lineTo(CANVAS_WIDTH, r * CELL_SIZE); ctx.stroke();
    }
    if (this.placingType && this.hoverCell) {
      const { col, row } = this.hoverCell;
      const valid = this._canPlace(col, row);
      ctx.fillStyle   = valid ? 'rgba(0,255,180,0.15)' : 'rgba(255,60,60,0.15)';
      ctx.strokeStyle = valid ? 'rgba(0,255,180,0.5)'  : 'rgba(255,60,60,0.5)';
      ctx.lineWidth   = 1.5;
      ctx.fillRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
      ctx.strokeRect(col * CELL_SIZE + 1, row * CELL_SIZE + 1, CELL_SIZE - 2, CELL_SIZE - 2);
      if (valid) {
        const def = TOWER_TYPES[this.placingType];
        ctx.beginPath();
        ctx.arc(col * CELL_SIZE + CELL_SIZE / 2, row * CELL_SIZE + CELL_SIZE / 2, def.range, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(100,220,255,0.3)';
        ctx.lineWidth = 1; ctx.setLineDash([5, 4]); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle = 'rgba(100,220,255,0.05)'; ctx.fill();
      }
    }
  }

  _drawPaths(ctx) {
    for (const path of PATHS) {
      for (const [col, row] of path) {
        const x = col * CELL_SIZE, y = row * CELL_SIZE;
        const grd = ctx.createLinearGradient(x, y, x + CELL_SIZE, y + CELL_SIZE);
        grd.addColorStop(0, 'rgba(30,80,100,0.5)');
        grd.addColorStop(1, 'rgba(10,50,80,0.5)');
        ctx.fillStyle = grd; ctx.fillRect(x, y, CELL_SIZE, CELL_SIZE);
        ctx.strokeStyle = 'rgba(0,180,220,0.15)'; ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, CELL_SIZE - 1, CELL_SIZE - 1);
      }
      const t = this.gameTime;
      for (let i = 0; i < path.length - 1; i++) {
        const [c1, r1] = path[i], [c2, r2] = path[i + 1];
        const mx = (c1 + c2) / 2 * CELL_SIZE + CELL_SIZE / 2;
        const my = (r1 + r2) / 2 * CELL_SIZE + CELL_SIZE / 2;
        const ang = Math.atan2(r2 - r1, c2 - c1);
        ctx.save(); ctx.translate(mx, my); ctx.rotate(ang);
        ctx.fillStyle = `rgba(0,220,255,${0.3 + 0.2 * Math.sin(t * 2 - i * 0.5)})`;
        ctx.beginPath(); ctx.moveTo(-5, -4); ctx.lineTo(5, 0); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }
  }

  _generateDecorations() {
    const decs = [], usedCells = new Set();
    for (let i = 0; i < 40; i++) {
      let col, row, tries = 0;
      do {
        col = randInt(0, COLS - 1); row = randInt(0, ROWS - 1); tries++;
      } while (tries < 20 && (
        PATH_SET.has(`${col},${row}`) ||
        (col === TOWER_TILE.col && row === TOWER_TILE.row) ||
        usedCells.has(`${col},${row}`)
      ));
      if (tries >= 20) continue;
      usedCells.add(`${col},${row}`);
      decs.push({
        x: col * CELL_SIZE + CELL_SIZE / 2 + randFloat(-8, 8),
        y: row * CELL_SIZE + CELL_SIZE / 2 + randFloat(-8, 8),
        type: randInt(0, 3), size: randFloat(0.6, 1.2),
        hue: randInt(150, 220), phase: randFloat(0, Math.PI * 2),
      });
    }
    return decs;
  }

  _drawDecorations(ctx) {
    const t = this.gameTime;
    for (const d of this.decorations) {
      ctx.save(); ctx.translate(d.x, d.y); ctx.scale(d.size, d.size);
      switch (d.type) {
        case 0: this._drawCoral(ctx, t, d.phase);   break;
        case 1: this._drawRock(ctx, d.hue);          break;
        case 2: this._drawPlant(ctx, t, d.phase);   break;
        case 3: this._drawAnemone(ctx, t, d.phase); break;
      }
      ctx.restore();
    }
  }

  _drawCoral(ctx, t, phase) {
    const colors = ['#ff6b9d','#ff8c42','#ff4757','#2ed573','#1e90ff'];
    const c = colors[Math.floor(phase * colors.length / (Math.PI * 2))];
    ctx.strokeStyle = c; ctx.lineWidth = 3; ctx.lineCap = 'round';
    for (let b = 0; b < 4; b++) {
      const ang = (b / 4) * Math.PI * 2 + Math.sin(t * 0.5 + phase) * 0.1;
      const len = 14 + Math.sin(t + phase + b) * 2;
      ctx.beginPath(); ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len - 2); ctx.stroke();
      ctx.fillStyle = c;
      ctx.beginPath(); ctx.arc(Math.cos(ang)*len, Math.sin(ang)*len-2, 3, 0, Math.PI*2); ctx.fill();
    }
    const grd = ctx.createRadialGradient(0,0,0,0,0,18);
    grd.addColorStop(0, hexAlpha(c, 0.15)); grd.addColorStop(1, hexAlpha(c, 0));
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(0,0,18,0,Math.PI*2); ctx.fill();
  }

  _drawRock(ctx, hue) {
    ctx.fillStyle = `hsl(${hue},20%,15%)`;
    ctx.beginPath(); ctx.ellipse(0, 2, 12, 9, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = `hsl(${hue},20%,25%)`;
    ctx.beginPath(); ctx.ellipse(-2, 0, 9, 7, -0.3, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = `hsl(${hue},30%,35%)`; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(-3,-1,5,Math.PI*0.8,Math.PI*1.8); ctx.stroke();
  }

  _drawPlant(ctx, t, phase) {
    ctx.strokeStyle = '#1a9e5a'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let s = 0; s < 3; s++) {
      ctx.save();
      ctx.rotate(Math.sin(t * 0.9 + phase + s) * 0.15 + (s - 1) * 0.3);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(4, -10, 0, -20); ctx.stroke();
      ctx.fillStyle = '#2ed573';
      ctx.beginPath(); ctx.ellipse(2, -18, 5, 3, 0.5, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
  }

  _drawAnemone(ctx, t, phase) {
    ctx.strokeStyle = '#ff6b9d'; ctx.lineWidth = 2;
    for (let i = 0; i < 8; i++) {
      ctx.save();
      ctx.rotate((i / 8) * Math.PI * 2 + Math.sin(t * 1.5 + phase + i) * 0.2);
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -12); ctx.stroke();
      ctx.fillStyle = '#ff4fa0';
      ctx.beginPath(); ctx.arc(0, -12, 3, 0, Math.PI*2); ctx.fill();
      ctx.restore();
    }
    ctx.fillStyle = '#ff4fa0'; ctx.beginPath(); ctx.arc(0,0,4,0,Math.PI*2); ctx.fill();
  }

  _drawPlacementPreview(ctx) {
    if (!this.placingType || !this.hoverCell) return;
    const { col, row } = this.hoverCell;
    if (!this._canPlace(col, row)) return;
    const def = TOWER_TYPES[this.placingType];
    const x = col * CELL_SIZE + CELL_SIZE / 2, y = row * CELL_SIZE + CELL_SIZE / 2;
    ctx.globalAlpha = 0.5;
    const grd = ctx.createRadialGradient(x, y, 0, x, y, CELL_SIZE * 0.5);
    grd.addColorStop(0, def.glowColor); grd.addColorStop(1, hexAlpha(def.glowColor, 0));
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(x, y, CELL_SIZE * 0.5, 0, Math.PI*2); ctx.fill();
    ctx.globalAlpha = 1;
  }

  _drawTowers(ctx)     { for (const t of this.towers)     t.draw(ctx, t === this.selectedTower); }
  _drawEnemies(ctx)    { for (const e of this.enemies)    e.draw(ctx); }
  _drawProjectiles(ctx){ for (const p of this.projectiles) p.draw(ctx); }

  _drawParticles(ctx) {
    for (const p of this.particles) {
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.fillStyle   = p.color;
      ctx.beginPath(); ctx.arc(p.x, p.y, Math.max(0.5, p.size * p.life), 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _drawSplashFX(ctx) {
    for (const s of this.splashFXs) {
      ctx.globalAlpha = s.life * 0.5; ctx.strokeStyle = s.color; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(s.x, s.y, s.radius, 0, Math.PI*2); ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  _drawChainBolts(ctx) {
    for (const b of this.chainBolts) {
      ctx.globalAlpha = b.life; ctx.strokeStyle = b.color;
      ctx.lineWidth = 2; ctx.shadowColor = b.color; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.moveTo(b.x1, b.y1);
      for (let i = 1; i < 6; i++) {
        const frac = i / 6;
        ctx.lineTo(
          b.x1 + (b.x2 - b.x1) * frac + (Math.random() - 0.5) * 20,
          b.y1 + (b.y2 - b.y1) * frac + (Math.random() - 0.5) * 20
        );
      }
      ctx.lineTo(b.x2, b.y2); ctx.stroke(); ctx.shadowBlur = 0;
    }
    ctx.globalAlpha = 1;
  }

  _drawBubbles(ctx) {
    for (const b of this.bubbles) {
      const a = b.alpha * (0.7 + Math.sin(this.gameTime * 0.8 + b.phase) * 0.3);
      ctx.globalAlpha = a;
      ctx.strokeStyle = 'rgba(150,220,255,0.75)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(b.x, b.y, b.r, 0, Math.PI*2); ctx.stroke();
      ctx.fillStyle = 'rgba(150,220,255,0.07)'; ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.25)';
      ctx.beginPath(); ctx.arc(b.x - b.r*0.3, b.y - b.r*0.3, b.r*0.26, 0, Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  _drawFloatingTexts(ctx) {
    for (const f of this.floatingTexts) {
      ctx.globalAlpha = f.life; ctx.fillStyle = f.color;
      ctx.font = 'bold 14px Orbitron, sans-serif'; ctx.textAlign = 'center';
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1; ctx.textAlign = 'left';
  }

  _drawOceanTower(ctx) {
    const col = TOWER_TILE.col, row = TOWER_TILE.row;
    const x = col * CELL_SIZE + CELL_SIZE / 2;
    const y = row * CELL_SIZE + CELL_SIZE / 2;
    const t = this.oceanTowerAnim, hit = this.oceanTowerHit > 0;
    const hpPct = this.oceanHp / OCEAN_TOWER_MAX_HP;

    ctx.save(); ctx.translate(x, y);

    // Low-HP warning pulse
    if (hpPct <= 0.3) {
      const pulse = 0.5 + Math.sin(t * 5) * 0.5;
      const pg = ctx.createRadialGradient(0,0,0,0,0,CELL_SIZE*2.2);
      pg.addColorStop(0, `rgba(255,50,50,${0.1*pulse})`); pg.addColorStop(1,'rgba(255,0,0,0)');
      ctx.fillStyle = pg; ctx.beginPath(); ctx.arc(0,0,CELL_SIZE*2.2,0,Math.PI*2); ctx.fill();
    }

    // Outer aura
    const outerR = CELL_SIZE * 1.6 + Math.sin(t * 1.2) * 5;
    const og = ctx.createRadialGradient(0,0,0,0,0,outerR);
    og.addColorStop(0, hit ? 'rgba(255,80,80,0.15)' : 'rgba(0,220,255,0.12)');
    og.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = og; ctx.beginPath(); ctx.arc(0,0,outerR,0,Math.PI*2); ctx.fill();

    // Energy rings
    for (let i = 0; i < 3; i++) {
      const phase = (t * 0.8 + i * (Math.PI * 2 / 3)) % (Math.PI * 2);
      ctx.beginPath(); ctx.arc(0, 0, CELL_SIZE * 0.9 + i * 6, phase - 0.4, phase + 0.4);
      ctx.strokeStyle = hit ? `rgba(255,100,100,${0.6-i*0.15})` : `rgba(0,220,255,${0.6-i*0.15})`;
      ctx.lineWidth = 3 - i; ctx.stroke();
    }

    // Base disc
    ctx.fillStyle = 'rgba(0,30,60,0.9)';
    ctx.beginPath(); ctx.arc(0,0,CELL_SIZE*0.75,0,Math.PI*2); ctx.fill();
    ctx.strokeStyle = hit ? 'rgba(255,100,100,0.8)' : 'rgba(0,220,255,0.8)';
    ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0,0,CELL_SIZE*0.75,0,Math.PI*2); ctx.stroke();

    // Crystal
    const cc = hit ? '#ff6060' : hpPct > 0.6 ? '#00e5ff' : hpPct > 0.3 ? '#ffcc00' : '#ff4444';
    const cg = ctx.createRadialGradient(0,-CELL_SIZE*0.1,0,0,0,CELL_SIZE*0.5);
    cg.addColorStop(0,'#ffffff'); cg.addColorStop(0.3,cc); cg.addColorStop(1,hexAlpha(cc,0.3));
    ctx.shadowColor = cc; ctx.shadowBlur = 14;
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(0,-CELL_SIZE*0.6); ctx.lineTo(-CELL_SIZE*0.28,0);
    ctx.lineTo(0,CELL_SIZE*0.2); ctx.lineTo(CELL_SIZE*0.28,0);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = cc; ctx.lineWidth = 1.5; ctx.stroke(); ctx.shadowBlur = 0;

    // HP bar
    const bw = CELL_SIZE * 2, bh = 7;
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.beginPath(); rrect(ctx, -bw/2-1, CELL_SIZE*0.85, bw+2, bh+2, 3); ctx.fill();
    const hc = hpPct > 0.6 ? '#22c55e' : hpPct > 0.3 ? '#f59e0b' : '#ef4444';
    ctx.fillStyle = hc; ctx.shadowColor = hc; ctx.shadowBlur = 5;
    ctx.beginPath(); rrect(ctx, -bw/2, CELL_SIZE*0.85+1, bw*hpPct, bh, 3); ctx.fill();
    ctx.shadowBlur = 0;

    ctx.restore();
  }

  _drawWaveCountdown(ctx) {
    if (!this.waveManager.isCountingDown) return;
    const secs = Math.ceil(this.waveManager.countdown);
    const cx = CANVAS_WIDTH / 2, cy = 48;
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath(); rrect(ctx, cx-165, cy-22, 330, 36, 8); ctx.fill();
    ctx.font = 'bold 15px Orbitron, sans-serif';
    ctx.fillStyle = '#00e5ff'; ctx.textAlign = 'center';
    ctx.fillText(
      this.waveManager.currentWave === 0
        ? `Wave 1 starts in ${secs}s`
        : `Wave ${this.waveManager.currentWave + 1} in ${secs}s – ${this.waveManager.waveLabel}`,
      cx, cy + 6
    );
    ctx.restore();
  }

  // ── Placement helpers ─────────────────────────────────────────

  _canPlace(col, row) {
    if (col < 0 || row < 0 || col >= COLS || row >= ROWS) return false;
    if (PATH_SET.has(`${col},${row}`)) return false;
    if (col === TOWER_TILE.col && row === TOWER_TILE.row) return false;
    if (this.towers.find(t => t.col === col && t.row === row)) return false;
    return true;
  }

  _tryPlaceTower(col, row) {
    if (!this.placingType) return;
    const def = TOWER_TYPES[this.placingType];
    if (!def || !this._canPlace(col, row) || this.coins < def.cost) return;
    this.coins -= def.cost;
    this.towers.push(new Tower(this.placingType, col, row));
    this.placingType = null;
    audioEngine.playTowerPlace();
    this._emit('onCoinsChange', this.coins);
  }

  _emit(event, data) {
    if (this.cb[event]) this.cb[event](data);
  }

  get waveInfo() {
    return {
      current:   this.waveManager.displayWave,
      total:     this.waveManager.totalWaves,
      state:     this.waveManager.state,
      countdown: Math.ceil(this.waveManager.countdown),
      label:     this.waveManager.waveLabel,
    };
  }

  get enemyCount()      { return this.enemies.filter(e => !e.dead && !e.reachedEnd).length; }
  get enemiesDefeated() { return this.enemiesDefeatedCount; }
  get wavesCompleted()  { return Math.max(0, this.waveManager.currentWave); }
}
