// ============================================================
//  AQUA GUARDIANS – Collision & hit detection
// ============================================================
import { dist } from '../utils/helpers.js';
import { TOWER_TYPES } from '../utils/constants.js';

export class CollisionManager {
  /**
   * Process all projectiles against all enemies.
   * Returns { coinsEarned, enemiesKilled, particleEvents }
   * Mutates projectiles (marks dead) and enemies (deals damage).
   */
  static process(projectiles, enemies) {
    let coinsEarned   = 0;
    let enemiesKilled = 0;
    const particleEvents = [];

    for (const proj of projectiles) {
      if (!proj.hit || proj._processed) continue;
      proj._processed = true;

      const target = enemies.find(e => e.id === proj.targetId && !e.dead);
      if (!target) continue;

      // Apply damage
      const wasAlive = target.hp > 0;
      target.takeDamage(proj.damage);
      particleEvents.push({ x: target.x, y: target.y, color: proj.color, type: 'hit' });

      if (target.hp <= 0 && wasAlive) {
        coinsEarned  += target.reward;
        enemiesKilled++;
        particleEvents.push({ x: target.x, y: target.y, color: target.glowColor, type: 'death' });
      }

      // Splash damage for bubble blaster
      if (proj.splashRadius > 0) {
        for (const e of enemies) {
          if (e.id === proj.targetId || e.dead) continue;
          if (dist(proj.x, proj.y, e.x, e.y) <= proj.splashRadius) {
            const splashDmg = Math.round(proj.damage * 0.5);
            const wasA = e.hp > 0;
            e.takeDamage(splashDmg);
            if (e.hp <= 0 && wasA) {
              coinsEarned  += e.reward;
              enemiesKilled++;
              particleEvents.push({ x: e.x, y: e.y, color: e.glowColor, type: 'death' });
            }
          }
        }
        particleEvents.push({ x: proj.x, y: proj.y, color: proj.color, type: 'splash', radius: proj.splashRadius });
      }

      // Chain lightning
      if (proj.chainCount > 0) {
        let lastX    = target.x;
        let lastY    = target.y;
        const chained = new Set([target.id]);
        let hops     = proj.chainCount;

        while (hops-- > 0) {
          // Find closest unchained enemy
          let nearest  = null;
          let nearestD = 180;
          for (const e of enemies) {
            if (e.dead || chained.has(e.id)) continue;
            const d = dist(lastX, lastY, e.x, e.y);
            if (d < nearestD) { nearest = e; nearestD = d; }
          }
          if (!nearest) break;
          chained.add(nearest.id);
          particleEvents.push({ x: lastX, y: lastY, x2: nearest.x, y2: nearest.y, color: proj.color, type: 'chain' });
          const wasA2 = nearest.hp > 0;
          nearest.takeDamage(Math.round(proj.damage * 0.6));
          lastX = nearest.x;
          lastY = nearest.y;
          if (nearest.hp <= 0 && wasA2) {
            coinsEarned  += nearest.reward;
            enemiesKilled++;
            particleEvents.push({ x: nearest.x, y: nearest.y, color: nearest.glowColor, type: 'death' });
          }
        }
      }
    }

    return { coinsEarned, enemiesKilled, particleEvents };
  }
}
