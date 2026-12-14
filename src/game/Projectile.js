// ============================================================
//  AQUA GUARDIANS – Projectile class
// ============================================================
import { TOWER_TYPES } from '../utils/constants.js';
import { dist, hexAlpha, nextId } from '../utils/helpers.js';

export class Projectile {
  constructor(tower, targetEnemy) {
    const def = TOWER_TYPES[tower.type];

    this.id           = nextId();
    this.towerType    = tower.type;
    this.x            = tower.x;
    this.y            = tower.y;
    this.targetId     = targetEnemy.id;
    this.damage       = tower.damage;
    this.speed        = def.projectileSpeed;
    this.color        = def.projectileColor;
    this.dead         = false;
    this.hit          = false;

    // Chain lightning specifics
    this.chainCount   = tower.chainCount || def.chainCount || 0;
    this.chainedIds   = new Set([targetEnemy.id]);

    // Splash
    this.splashRadius = tower.splashRadius || def.splashRadius || 0;

    // Tail trail
    this.trail        = [];
    this.maxTrail     = 6;

    // Visual
    this.angle        = Math.atan2(targetEnemy.y - this.y, targetEnemy.x - this.x);
    this.size         = this._baseSize();

    // For rendering harpoon differently
    this.isHarpoon    = tower.type === 'HARPOON_LAUNCHER';
    this.isBubble     = tower.type === 'BUBBLE_BLASTER';
    this.isElectric   = tower.type === 'ELECTRIC_TURRET';
  }

  _baseSize() {
    switch (this.towerType) {
      case 'CORAL_SHOOTER':  return 5;
      case 'BUBBLE_BLASTER': return 7;
      case 'ELECTRIC_TURRET':return 4;
      case 'HARPOON_LAUNCHER':return 8;
      default:               return 5;
    }
  }

  update(dt, enemies) {
    if (this.dead) return;

    // Find target
    const target = enemies.find(e => e.id === this.targetId && !e.dead);
    if (!target) {
      this.dead = true;
      return;
    }

    this.angle = Math.atan2(target.y - this.y, target.x - this.x);
    const step = this.speed * dt;
    const d    = dist(this.x, this.y, target.x, target.y);

    // Store trail
    this.trail.push({ x: this.x, y: this.y });
    if (this.trail.length > this.maxTrail) this.trail.shift();

    if (step >= d) {
      // Hit!
      this.x    = target.x;
      this.y    = target.y;
      this.hit  = true;
      this.dead = true;
      return;
    }

    this.x += Math.cos(this.angle) * step;
    this.y += Math.sin(this.angle) * step;
  }

  draw(ctx) {
    if (this.dead && !this.hit) return;

    ctx.save();

    if (this.isElectric) {
      this._drawElectric(ctx);
    } else if (this.isBubble) {
      this._drawBubble(ctx);
    } else if (this.isHarpoon) {
      this._drawHarpoon(ctx);
    } else {
      this._drawDefault(ctx);
    }

    ctx.restore();
  }

  _drawDefault(ctx) {
    // Trail
    for (let i = 0; i < this.trail.length; i++) {
      const alpha = (i / this.trail.length) * 0.4;
      const size  = this.size * (i / this.trail.length) * 0.7;
      ctx.fillStyle = hexAlpha(this.color, alpha);
      ctx.beginPath();
      ctx.arc(this.trail[i].x, this.trail[i].y, size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Glow
    const grd = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, this.size * 2);
    grd.addColorStop(0, hexAlpha(this.color, 0.9));
    grd.addColorStop(1, hexAlpha(this.color, 0));
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size * 2, 0, Math.PI * 2);
    ctx.fill();

    // Core
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawBubble(ctx) {
    // Transparent bubble with glow
    ctx.strokeStyle = hexAlpha(this.color, 0.9);
    ctx.lineWidth   = 2;
    ctx.fillStyle   = hexAlpha(this.color, 0.2);
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Shine
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath();
    ctx.arc(this.x - this.size * 0.3, this.y - this.size * 0.3, this.size * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawElectric(ctx) {
    // Zigzag lightning bolt
    ctx.strokeStyle = this.color;
    ctx.lineWidth   = 2;
    ctx.shadowColor = this.color;
    ctx.shadowBlur  = 10;
    ctx.globalAlpha = 0.9;

    const len = 12;
    ctx.beginPath();
    ctx.moveTo(this.x, this.y);
    ctx.lineTo(this.x + Math.cos(this.angle) * len, this.y + Math.sin(this.angle) * len);
    ctx.stroke();

    ctx.shadowBlur  = 0;
    ctx.globalAlpha = 1;

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(this.x, this.y, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  _drawHarpoon(ctx) {
    ctx.save();
    ctx.translate(this.x, this.y);
    ctx.rotate(this.angle);

    const s = this.size;
    // Shaft
    ctx.strokeStyle = this.color;
    ctx.lineWidth   = 3;
    ctx.beginPath();
    ctx.moveTo(-s * 2, 0);
    ctx.lineTo(s * 2, 0);
    ctx.stroke();

    // Tip
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(s * 2, 0);
    ctx.lineTo(s * 2 - 6,  -4);
    ctx.lineTo(s * 2 + 4, 0);
    ctx.lineTo(s * 2 - 6,  4);
    ctx.closePath();
    ctx.fill();

    // Glow
    const grd = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 3);
    grd.addColorStop(0, hexAlpha(this.color, 0.5));
    grd.addColorStop(1, hexAlpha(this.color, 0));
    ctx.fillStyle = grd;
    ctx.beginPath();
    ctx.arc(0, 0, s * 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }
}
