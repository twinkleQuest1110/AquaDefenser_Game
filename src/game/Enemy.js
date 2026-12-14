// ============================================================
//  AQUA GUARDIANS – Enemy class
// ============================================================
import { ENEMY_TYPES, PATHS, CELL_SIZE } from '../utils/constants.js';
import { dist, hexAlpha, randFloat, nextId } from '../utils/helpers.js';

export class Enemy {
  constructor(typeId, pathIndex, waveNumber, difficultyMults = { hpMult: 1, speedMult: 1, rewardMult: 1 }) {
    const def = ENEMY_TYPES[typeId];
    if (!def) throw new Error(`Unknown enemy type: ${typeId}`);

    this.id        = nextId();
    this.type      = typeId;
    this.def       = def;
    this.pathIndex = pathIndex;

    // Scale HP with wave AND difficulty
    const waveMult = 1 + (waveNumber - 1) * 0.18;
    this.maxHp     = Math.round(def.baseHp * waveMult * difficultyMults.hpMult);
    this.hp        = this.maxHp;
    this.speed     = def.speed * (1 + (waveNumber - 1) * 0.04) * difficultyMults.speedMult;
    this.damage    = def.damage;
    this.reward    = Math.round(def.reward * difficultyMults.rewardMult);
    this.color     = def.color;
    this.glowColor = def.glowColor;
    this.size      = def.size;
    this.shape     = def.shape;
    this.isBoss    = def.isBoss || false;

    // Position – start at first cell of the chosen path
    const path   = PATHS[pathIndex];
    const [sc, sr] = path[0];
    this.x       = sc * CELL_SIZE + CELL_SIZE / 2;
    this.y       = sr * CELL_SIZE + CELL_SIZE / 2;

    this.pathStep = 0;  // index into path waypoints
    this.path     = path.map(([c, r]) => ({
      x: c * CELL_SIZE + CELL_SIZE / 2,
      y: r * CELL_SIZE + CELL_SIZE / 2,
    }));

    this.reachedEnd  = false;
    this.dead        = false;
    this.dying       = false;
    this.dyingTimer  = 0;
    this.dyingDuration = 0.5;

    // Visual state
    this.animTime    = randFloat(0, Math.PI * 2);
    this.flashTimer  = 0;
    this.shakeX      = 0;
    this.shakeY      = 0;

    // Slow effect
    this.slowTimer   = 0;
    this.slowFactor  = 1;
  }

  /** Call once per frame; dt in seconds */
  update(dt) {
    this.animTime  += dt * 3;
    this.flashTimer = Math.max(0, this.flashTimer - dt);
    if (this.slowTimer > 0) {
      this.slowTimer -= dt;
      if (this.slowTimer <= 0) this.slowFactor = 1;
    }
    this.shakeX = this.flashTimer > 0 ? (Math.random() - 0.5) * 4 : 0;
    this.shakeY = this.flashTimer > 0 ? (Math.random() - 0.5) * 4 : 0;

    if (this.dying) {
      this.dyingTimer += dt;
      if (this.dyingTimer >= this.dyingDuration) this.dead = true;
      return;
    }

    if (this.reachedEnd) return;

    // Move along path
    const target = this.path[this.pathStep + 1];
    if (!target) {
      this.reachedEnd = true;
      return;
    }

    const effectiveSpeed = this.speed * this.slowFactor * CELL_SIZE * 1.8;
    const dx  = target.x - this.x;
    const dy  = target.y - this.y;
    const d   = Math.sqrt(dx * dx + dy * dy);
    const step = effectiveSpeed * dt;

    if (step >= d) {
      this.x = target.x;
      this.y = target.y;
      this.pathStep++;
      if (this.pathStep + 1 >= this.path.length) {
        this.reachedEnd = true;
      }
    } else {
      this.x += (dx / d) * step;
      this.y += (dy / d) * step;
    }
  }

  takeDamage(amount) {
    this.hp -= amount;
    this.flashTimer = 0.12;
    if (this.hp <= 0) {
      this.hp     = 0;
      this.dying  = true;
    }
  }

  applySlow(factor, duration) {
    this.slowFactor = factor;
    this.slowTimer  = duration;
  }

  draw(ctx) {
    if (this.dead) return;

    ctx.save();
    ctx.translate(this.x + this.shakeX, this.y + this.shakeY);

    const dyingScale = this.dying
      ? 1 - this.dyingTimer / this.dyingDuration
      : 1;
    ctx.scale(dyingScale, dyingScale);

    const alpha = this.dying ? 1 - this.dyingTimer / this.dyingDuration : 1;
    ctx.globalAlpha = alpha;

    // Flash white on hit
    if (this.flashTimer > 0) {
      ctx.filter = 'brightness(3)';
    }

    switch (this.shape) {
      case 'crab':     this._drawCrab(ctx);      break;
      case 'eel':      this._drawEel(ctx);       break;
      case 'jellyfish':this._drawJellyfish(ctx); break;
      case 'leviathan':this._drawLeviathan(ctx); break;
      default:         this._drawDefault(ctx);   break;
    }

    ctx.filter = 'none';

    // Health bar
    if (!this.dying) this._drawHealthBar(ctx);

    ctx.globalAlpha = 1;
    ctx.restore();
  }

  _drawCrab(ctx) {
    const s = this.size;
    const t = this.animTime;
    const c = this.color;
    const g = this.glowColor;

    // Glow
    const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.6);
    grd.addColorStop(0, hexAlpha(g, 0.5));
    grd.addColorStop(1, hexAlpha(g, 0));
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(0, 0, s * 1.6, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(0, 0, s, s * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Shell segments
    ctx.strokeStyle = hexAlpha('#000', 0.3);
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.ellipse(i * (s * 0.35), 0, s * 0.25, s * 0.6, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.5, s * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc( s * 0.3, -s * 0.5, s * 0.15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath(); ctx.arc(-s * 0.3, -s * 0.5, s * 0.08, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc( s * 0.3, -s * 0.5, s * 0.08, 0, Math.PI * 2); ctx.fill();

    // Claws (animated)
    const clawAngle = Math.sin(t) * 0.3;
    ctx.strokeStyle = c;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-s * 0.8, s * 0.1);
    ctx.lineTo(-s * 0.8 - s * Math.cos(clawAngle) * 0.4, s * 0.1 + s * Math.sin(clawAngle) * 0.4);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(s * 0.8, s * 0.1);
    ctx.lineTo(s * 0.8 + s * Math.cos(clawAngle) * 0.4, s * 0.1 + s * Math.sin(-clawAngle) * 0.4);
    ctx.stroke();
  }

  _drawEel(ctx) {
    const s  = this.size;
    const t  = this.animTime;
    const c  = this.color;
    const g  = this.glowColor;

    const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.4);
    grd.addColorStop(0, hexAlpha(g, 0.4));
    grd.addColorStop(1, hexAlpha(g, 0));
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, 0, s * 1.4, 0, Math.PI * 2); ctx.fill();

    // Snake-like body
    ctx.strokeStyle = c;
    ctx.lineWidth   = s * 0.8;
    ctx.lineCap     = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 10; i++) {
      const frac = i / 10;
      const bx   = (frac - 0.5) * s * 3;
      const by   = Math.sin(t + frac * Math.PI * 2) * s * 0.5;
      i === 0 ? ctx.moveTo(bx, by) : ctx.lineTo(bx, by);
    }
    ctx.stroke();

    // Head
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(s * 1.3, Math.sin(t) * s * 0.5, s * 0.6, s * 0.4, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eye
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(s * 1.5, Math.sin(t) * s * 0.5 - s * 0.1, s * 0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a1a2e';
    ctx.beginPath();
    ctx.arc(s * 1.52, Math.sin(t) * s * 0.5 - s * 0.1, s * 0.08, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawJellyfish(ctx) {
    const s  = this.size;
    const t  = this.animTime;
    const c  = this.color;
    const g  = this.glowColor;

    const pulse = 0.9 + Math.sin(t * 1.5) * 0.1;
    ctx.scale(pulse, pulse);

    const grd = ctx.createRadialGradient(0, -s * 0.2, 0, 0, 0, s * 1.8);
    grd.addColorStop(0, hexAlpha(g, 0.7));
    grd.addColorStop(1, hexAlpha(g, 0));
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, 0, s * 1.8, 0, Math.PI * 2); ctx.fill();

    // Bell
    ctx.fillStyle = hexAlpha(c, 0.7);
    ctx.beginPath();
    ctx.arc(0, -s * 0.3, s, 0, Math.PI);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = hexAlpha(c, 0.4);
    ctx.beginPath();
    ctx.arc(0, -s * 0.3, s * 0.7, 0, Math.PI);
    ctx.closePath();
    ctx.fill();

    // Tentacles
    ctx.strokeStyle = hexAlpha(c, 0.6);
    ctx.lineWidth   = 1.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      const tx = i * (s * 0.3);
      const ty = s * 0.7;
      ctx.moveTo(tx, ty);
      ctx.bezierCurveTo(
        tx + Math.sin(t + i) * s * 0.3, ty + s * 0.5,
        tx - Math.sin(t + i) * s * 0.3, ty + s,
        tx, ty + s * 1.4
      );
      ctx.stroke();
    }
  }

  _drawLeviathan(ctx) {
    const s = this.size;
    const t = this.animTime;
    const c = this.color;
    const g = this.glowColor;

    // Large glow
    const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.5);
    grd.addColorStop(0, hexAlpha(g, 0.6));
    grd.addColorStop(0.5, hexAlpha(g, 0.2));
    grd.addColorStop(1, hexAlpha(g, 0));
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, 0, s * 2.5, 0, Math.PI * 2); ctx.fill();

    // Body – serpentine
    ctx.strokeStyle = c;
    ctx.lineWidth   = s * 1.2;
    ctx.lineCap     = 'round';
    ctx.beginPath();
    for (let i = 0; i <= 12; i++) {
      const frac = i / 12;
      const bx   = (frac - 0.5) * s * 4.5;
      const by   = Math.sin(t + frac * Math.PI * 2.5) * s * 0.7;
      i === 0 ? ctx.moveTo(bx, by) : ctx.lineTo(bx, by);
    }
    ctx.stroke();

    // Head
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(s * 2, Math.sin(t) * s * 0.7, s * 1.1, s * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Jaws
    const jawOpen = (Math.sin(t * 2) + 1) * 0.3;
    ctx.fillStyle = hexAlpha('#1a1a2e', 0.8);
    ctx.beginPath();
    ctx.ellipse(s * 2.4, Math.sin(t) * s * 0.7 + s * 0.3 + jawOpen * s * 0.3, s * 0.6, s * 0.3 + jawOpen * s * 0.2, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes – glowing
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(s * 1.7, Math.sin(t) * s * 0.7 - s * 0.25, s * 0.22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff4444';
    ctx.beginPath(); ctx.arc(s * 1.7, Math.sin(t) * s * 0.7 - s * 0.25, s * 0.14, 0, Math.PI * 2); ctx.fill();

    // Spines
    ctx.strokeStyle = hexAlpha(g, 0.8);
    ctx.lineWidth   = 2;
    for (let i = 0; i < 5; i++) {
      const frac = i / 4;
      const bx   = (frac * 0.6 - 0.3) * s * 4;
      const by   = Math.sin(t + frac * Math.PI * 2.5) * s * 0.7;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx + Math.sin(i) * s * 0.3, by - s * 0.8);
      ctx.stroke();
    }

    // Boss label
    ctx.fillStyle = '#ff6b6b';
    ctx.font      = `bold ${s * 0.6}px Orbitron, sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText('BOSS', 0, -s * 1.8);
  }

  _drawDefault(ctx) {
    const s = this.size;
    const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.4);
    grd.addColorStop(0, this.color);
    grd.addColorStop(1, hexAlpha(this.glowColor, 0));
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, 0, s, 0, Math.PI * 2); ctx.fill();
  }

  _drawHealthBar(ctx) {
    const bw   = Math.max(this.size * 2.4, 32);
    const bh   = this.isBoss ? 6 : 4;
    const bx   = -bw / 2;
    const by   = -this.size - (this.isBoss ? 20 : 14);
    const pct  = this.hp / this.maxHp;

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.beginPath(); ctx.roundRect(bx - 1, by - 1, bw + 2, bh + 2, 2); ctx.fill();

    const col = pct > 0.6 ? '#22c55e' : pct > 0.3 ? '#f59e0b' : '#ef4444';
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.roundRect(bx, by, bw * pct, bh, 2); ctx.fill();
  }
}
