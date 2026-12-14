import { ArrowLeft } from 'lucide-react';
import { TOWER_TYPES, ENEMY_TYPES } from '../utils/constants.js';

export default function Instructions({ onBack }) {
  const towers  = Object.values(TOWER_TYPES);
  const enemies = Object.values(ENEMY_TYPES);

  return (
    <div className="instructions-screen">
      <div className="instructions-content">
        <button className="back-btn" onClick={onBack}>
          <ArrowLeft size={18} /> Back
        </button>

        <h2 className="instr-title">🌊 How to Play</h2>

        <section className="instr-section">
          <h3>Objective</h3>
          <p>
            Protect the <strong>Ocean Core</strong> at the center of the battlefield.
            Enemies follow the glowing paths and attack the Core when they reach it.
            Survive all 10 waves to win!
          </p>
        </section>

        <section className="instr-section">
          <h3>Placing Towers</h3>
          <ol>
            <li>Select a tower from the <strong>bottom panel</strong>.</li>
            <li>Hover over the battlefield — green cells are valid placements.</li>
            <li>Click a valid cell to place the tower.</li>
            <li>Towers cannot be placed on paths or the Ocean Core tile.</li>
          </ol>
        </section>

        <section className="instr-section">
          <h3>Defense Towers</h3>
          <div className="instr-grid">
            {towers.map(t => (
              <div className="instr-card" key={t.id}>
                <span className="instr-card-icon">{t.icon}</span>
                <div>
                  <div className="instr-card-name">{t.name}</div>
                  <div className="instr-card-desc">{t.description}</div>
                  <div className="instr-card-cost">💰 {t.cost} · 3 upgrade levels</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="instr-section">
          <h3>Enemy Types</h3>
          <div className="instr-grid">
            {enemies.map(e => (
              <div className="instr-card" key={e.id} style={{ borderColor: e.glowColor + '44' }}>
                <div className="instr-enemy-dot" style={{ background: e.color }} />
                <div>
                  <div className="instr-card-name">{e.name}</div>
                  <div className="instr-card-desc">
                    HP: {e.baseHp} · Speed: {e.speed.toFixed(1)} · Damage: {e.damage}
                    {e.isBoss && <span className="boss-tag"> ⚠ BOSS</span>}
                  </div>
                  <div className="instr-card-cost">Reward: 💰{e.reward}</div>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="instr-section">
          <h3>Tips</h3>
          <ul>
            <li>Place towers at path bends for maximum coverage.</li>
            <li>Upgrade towers rather than buying many weak ones.</li>
            <li>Electric Turret is best against enemy clusters.</li>
            <li>Harpoon Launcher is ideal for armored enemies.</li>
            <li>Click a placed tower to upgrade or sell it.</li>
            <li>Use 2× speed during easy waves to earn coins faster.</li>
          </ul>
        </section>
      </div>
    </div>
  );
}
