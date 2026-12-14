// ============================================================
//  AQUA GUARDIANS – Defense Tower class
// ============================================================
import { TOWER_TYPES, CELL_SIZE } from '../utils/constants.js';
import { dist, hexAlpha, nextId, deepClone } from '../utils/helpers.js';
import { Projectile } from './Projectile.js';

export class Tower {
  constructor(typeId, col, row) {
    const def = TOWER_TYPES[typeId];
    if (!def) throw new Error(`Unknown tower type: ${typeId}`);

    this.id          = nextId();
    this.type        = typeId;
    this.def         = def;
    this.col         = col;
    this.row         = row;
    this.x           = col * CELL_SIZE + CELL_SIZE / 2;
    this.y           = row * CELL_SIZE + CELL_SIZE / 2;

    this.level       = 0;      // 0 = base, 1-3 = upgraded
    this.maxLevel    = def.upgrades.length;

    // Combat stats (may be overridden by upgrades)
    this.damage      = def.damage;
    this.range       = def.range;
    this.fireRate    = def.fireRate;   // shots / second
    this.chainCount  = def.chainCount || 0;
    this.splashRadius= def.splashRadius || 0;

    this.fireCooldown = 0;  // seconds until next shot
    this.target       = null;

    // Visual
    this.animTime     = 0;
    this.shootFlash   = 0;
    this.upgradeAnim  = 0;

    // Cost tracking for selling
    this.totalSpent   = def.cost;
  }

  /** dt in seconds; enemies array; returns new Projectile or null */
  update(dt, enemies) {
    this.animTime    += dt;
    this.fireCooldown = Math.max(0, this.fireCooldown - dt);
    this.shootFlash   = Math.max(0, this.shootFlash - dt);
    this.upgradeAnim  = Math.max(0, this.upgradeAnim - dt);

    // Find closest enemy in range
    let closest = null;
    let closestD = Infinity;
    for (const e of enemies) {
      if (e.dead || e.dying || e.reachedEnd) continue;
      const d = dist(this.x, this.y, e.x, e.y);
      if (d <= this.range && d < closestD) {
        closest  = e;
        closestD = d;
      }
    }
    this.target = closest;

    if (closest && this.fireCooldown <= 0) {
      this.fireCooldown = 1 / this.fireRate;
      this.shootFlash   = 0.1;
      return new Projectile(this, closest);
    }
    return null;
  }

  upgrade() {
    if (this.level >= this.maxLevel) return false;
    const upg    = this.def.upgrades[this.level];
    this.level++;
    this.damage       = upg.damage  ?? this.damage;
    this.range        = upg.range   ?? this.range;
    this.fireRate     = upg.fireRate ?? this.fireRate;
    this.chainCount   = upg.chainCount ?? this.chainCount;
    this.splashRadius = upg.splashRadius ?? this.splashRadius;
    this.totalSpent  += upg.cost;
    this.upgradeAnim  = 0.6;
    return true;
  }

  get nextUpgradeCost() {
    if (this.level >= this.maxLevel) return null;
    return this.def.upgrades[this.level].cost;
  }

  get sellValue() {
    return Math.floor(this.totalSpent * 0.6);
  }

  draw(ctx, selected = false) {
    ctx.save();
    ctx.translate(this.x, this.y);

    // Range ring when selected
    if (selected) {
      ctx.beginPath();
      ctx.arc(0, 0, this.range, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(100,220,255,0.35)';
      ctx.lineWidth   = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = 'rgba(100,220,255,0.06)';
      ctx.fill();
    }

    // Upgrade ring effect
    if (this.upgradeAnim > 0) {
      const r = (0.6 - this.upgradeAnim) / 0.6;
      ctx.beginPath();
      ctx.arc(0, 0, CELL_SIZE * 0.5 + r * CELL_SIZE, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,100,${(1 - r) * 0.8})`;
      ctx.lineWidth   = 3;
      ctx.stroke();
    }

    switch (this.type) {
      case 'CORAL_SHOOTER':   this._drawCoral(ctx);    break;
      case 'BUBBLE_BLASTER':  this._drawBubble(ctx);   break;
      case 'ELECTRIC_TURRET': this._drawElectric(ctx); break;
      case 'HARPOON_LAUNCHER':this._drawHarpoon(ctx);  break;
    }

    // Level stars
    if (this.level > 0) {
      for (let i = 0; i < this.level; i++) {
        ctx.fillStyle = '#fbbf24';
        ctx.font      = '9px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('★', (i - (this.level - 1) / 2) * 10, CELL_SIZE * 0.4);
      }
    }

    ctx.restore();
  }

  _drawCoral(ctx) {
    const s = CELL_SIZE * 0.4;
    const t = this.animTime;
    const c = this.def.color;
    const g = this.def.glowColor;

    // Base platform
    ctx.fillStyle = 'rgba(0,80,100,0.6)';
    ctx.beginPath(); ctx.ellipse(0, 4, s * 1.1, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();

    // Glow
    const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.5);
    grd.addColorStop(0, hexAlpha(g, this.shootFlash > 0 ? 0.9 : 0.4));
    grd.addColorStop(1, hexAlpha(g, 0));
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, 0, s * 1.5, 0, Math.PI * 2); ctx.fill();

    // Coral branches
    ctx.strokeStyle = c;
    ctx.lineWidth   = 3;
    ctx.lineCap     = 'round';
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + t * 0.3;
      const len = s * 0.9;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(Math.cos(ang) * len, Math.sin(ang) * len);
      ctx.stroke();
      // Tips
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(Math.cos(ang)*len, Math.sin(ang)*len, 4, 0, Math.PI*2); ctx.fill();
    }

    // Center gem
    ctx.fillStyle = this.shootFlash > 0 ? '#fff' : c;
    ctx.beginPath(); ctx.arc(0, 0, 6, 0, Math.PI * 2); ctx.fill();
  }

  _drawBubble(ctx) {
    const s = CELL_SIZE * 0.4;
    const t = this.animTime;
    const c = this.def.color;
    const g = this.def.glowColor;

    ctx.fillStyle = 'rgba(0,60,120,0.6)';
    ctx.beginPath(); ctx.ellipse(0, 4, s * 1.1, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();

    // Main tube
    ctx.fillStyle = hexAlpha(c, 0.8);
    ctx.strokeStyle = g;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-s * 0.3, -s * 0.9, s * 0.6, s * 1.0, 4); ctx.fill(); ctx.stroke();

    // Nozzle
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, -s * 0.9, s * 0.22, 0, Math.PI * 2); ctx.fill();

    // Bubble particles
    for (let i = 0; i < 3; i++) {
      const phase = (t + i * 1.2) % 2;
      const by    = -s * 0.9 - phase * s * 0.9;
      const alpha = 1 - phase / 2;
      ctx.strokeStyle = hexAlpha(g, alpha);
      ctx.lineWidth   = 1.5;
      ctx.beginPath(); ctx.arc(0, by, 4 + phase * 2, 0, Math.PI * 2); ctx.stroke();
    }

    // Glow on shoot
    if (this.shootFlash > 0) {
      const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 1.6);
      grd.addColorStop(0, hexAlpha(g, 0.6));
      grd.addColorStop(1, hexAlpha(g, 0));
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(0, 0, s * 1.6, 0, Math.PI * 2); ctx.fill();
    }
  }

  _drawElectric(ctx) {
    const s = CELL_SIZE * 0.4;
    const t = this.animTime;
    const c = this.def.color;
    const g = this.def.glowColor;

    ctx.fillStyle = 'rgba(60,30,0,0.6)';
    ctx.beginPath(); ctx.ellipse(0, 4, s * 1.1, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();

    // Coil base
    ctx.fillStyle = hexAlpha(c, 0.7);
    ctx.strokeStyle = g;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(-s * 0.4, -s * 0.5, s * 0.8, s * 0.9, 4);
    ctx.fill(); ctx.stroke();

    // Electrode spikes (rotating)
    ctx.strokeStyle = g;
    ctx.lineWidth   = 2;
    for (let i = 0; i < 4; i++) {
      const ang = (i / 4) * Math.PI * 2 + t * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(ang) * s * 0.3, Math.sin(ang) * s * 0.3 - s * 0.2);
      ctx.lineTo(Math.cos(ang) * s * 0.7, Math.sin(ang) * s * 0.7 - s * 0.2);
      ctx.stroke();
    }

    // Spark glow
    const sparkAlpha = this.shootFlash > 0 ? 0.9 : 0.3 + Math.sin(t * 8) * 0.2;
    const grd = ctx.createRadialGradient(0, -s * 0.2, 0, 0, -s * 0.2, s * 1.2);
    grd.addColorStop(0, hexAlpha(g, sparkAlpha));
    grd.addColorStop(1, hexAlpha(g, 0));
    ctx.fillStyle = grd;
    ctx.beginPath(); ctx.arc(0, -s * 0.2, s * 1.2, 0, Math.PI * 2); ctx.fill();
  }

  _drawHarpoon(ctx) {
    const s = CELL_SIZE * 0.4;
    const t = this.animTime;
    const c = this.def.color;
    const g = this.def.glowColor;

    ctx.fillStyle = 'rgba(80,10,20,0.6)';
    ctx.beginPath(); ctx.ellipse(0, 4, s * 1.1, s * 0.5, 0, 0, Math.PI * 2); ctx.fill();

    // Barrel
    ctx.fillStyle = hexAlpha(c, 0.8);
    ctx.strokeStyle = g;
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(-s * 0.2, -s * 0.9, s * 0.4, s * 1.1, 3); ctx.fill(); ctx.stroke();

    // Tip
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -s * 0.9);
    ctx.lineTo(-s * 0.15, -s * 0.9 - 8);
    ctx.lineTo(s * 0.15, -s * 0.9 - 8);
    ctx.closePath();
    ctx.fill();

    // Side fins
    ctx.strokeStyle = hexAlpha(c, 0.6);
    ctx.lineWidth   = 3;
    ctx.beginPath(); ctx.moveTo(-s * 0.2, -s * 0.1); ctx.lineTo(-s * 0.5, -s * 0.1); ctx.stroke();
    ctx.beginPath(); ctx.moveTo( s * 0.2, -s * 0.1); ctx.lineTo( s * 0.5, -s * 0.1); ctx.stroke();

    if (this.shootFlash > 0) {
      const grd = ctx.createRadialGradient(0, -s * 0.5, 0, 0, -s * 0.5, s * 1.4);
      grd.addColorStop(0, hexAlpha(g, 0.7));
      grd.addColorStop(1, hexAlpha(g, 0));
      ctx.fillStyle = grd;
      ctx.beginPath(); ctx.arc(0, -s * 0.5, s * 1.4, 0, Math.PI * 2); ctx.fill();
    }
  }
}
