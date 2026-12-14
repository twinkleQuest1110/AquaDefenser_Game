import { X, ArrowUp, DollarSign, Target, Zap, Shield } from 'lucide-react';
import { TOWER_TYPES } from '../utils/constants.js';

const TOWER_LIST = Object.values(TOWER_TYPES);

export default function TowerPanel({
  coins, placingType, selectedTower,
  onSelect, onCancel, onUpgrade, onSell,
}) {
  return (
    <div className="tower-panel">
      <div className="tower-panel-header">
        <Shield size={13} className="tp-header-icon" />
        <span className="tower-panel-title">Defense Towers</span>
        {placingType && (
          <button className="tp-cancel-btn" onClick={onCancel}>
            <X size={12} /> Cancel
          </button>
        )}
      </div>

      <div className="tower-shop">
        {TOWER_LIST.map((def) => {
          const affordable = coins >= def.cost;
          const isPlacing  = placingType === def.id;
          return (
            <TowerCard
              key={def.id}
              def={def}
              affordable={affordable}
              isPlacing={isPlacing}
              onClick={() => isPlacing ? onCancel() : onSelect(def.id)}
            />
          );
        })}
      </div>

      {/* Placement hint */}
      {placingType && (
        <div className="placement-hint">
          <span className="ph-dot" />
          Click a valid tile to place · Right-click to cancel
        </div>
      )}

      {/* Selected tower info */}
      {selectedTower && !placingType && (
        <SelectedTowerInfo
          tower={selectedTower}
          coins={coins}
          onUpgrade={() => onUpgrade(selectedTower.id)}
          onSell={() => onSell(selectedTower.id)}
        />
      )}
    </div>
  );
}

function TowerCard({ def, affordable, isPlacing, onClick }) {
  const maxDmg   = 300;
  const maxRange = 265;
  const maxRate  = 3;

  return (
    <button
      className={`tower-card ${isPlacing ? 'tower-card-placing' : ''} ${!affordable ? 'tower-card-unaffordable' : ''}`}
      onClick={onClick}
      style={{ '--tower-color': def.glowColor, '--tower-glow': def.color }}
      title={`${def.name} – ${def.description}`}
    >
      {isPlacing && <div className="tower-card-placing-badge">PLACING</div>}

      <div className="tower-card-top">
        <div className="tower-card-icon">{def.icon}</div>
        <div className="tower-card-info">
          <div className="tower-card-name">{def.name}</div>
          <div className="tower-card-desc">{def.description}</div>
        </div>
      </div>

      <div className="tower-card-stats">
        <div className="tc-stat">
          <span className="tc-stat-icon">⚔️</span>
          <div className="tc-stat-bar-bg">
            <div className="tc-stat-bar-fill" style={{ width: `${(def.damage / maxDmg) * 100}%`, background: '#f87171' }} />
          </div>
          <span className="tc-stat-val">{def.damage}</span>
        </div>
        <div className="tc-stat">
          <span className="tc-stat-icon"><Target size={10}/></span>
          <div className="tc-stat-bar-bg">
            <div className="tc-stat-bar-fill" style={{ width: `${(def.range / maxRange) * 100}%`, background: '#60a5fa' }} />
          </div>
          <span className="tc-stat-val">{def.range}</span>
        </div>
        <div className="tc-stat">
          <span className="tc-stat-icon"><Zap size={10}/></span>
          <div className="tc-stat-bar-bg">
            <div className="tc-stat-bar-fill" style={{ width: `${(def.fireRate / maxRate) * 100}%`, background: '#4ade80' }} />
          </div>
          <span className="tc-stat-val">{def.fireRate.toFixed(1)}/s</span>
        </div>
      </div>

      <div className={`tower-card-cost ${!affordable ? 'cant-afford' : ''}`}>
        💰 {def.cost}
      </div>
    </button>
  );
}

function SelectedTowerInfo({ tower, coins, onUpgrade, onSell }) {
  const def         = TOWER_TYPES[tower.type];
  const upgradeCost = tower.nextUpgradeCost;
  const canUpgrade  = upgradeCost !== null && coins >= upgradeCost;
  const maxed       = tower.level >= tower.maxLevel;
  const sellValue   = tower.sellValue;

  // Next upgrade preview
  const nextUpg = !maxed ? def.upgrades[tower.level] : null;

  return (
    <div className="selected-tower-panel">
      {/* Header */}
      <div className="stp-header">
        <span className="stp-icon">{def.icon}</span>
        <div className="stp-title-block">
          <div className="stp-name">{def.name}</div>
          <div className="stp-desc">{def.description}</div>
        </div>
        <div className="stp-level-badge">
          LV {tower.level + 1}
        </div>
      </div>

      {/* Upgrade stars */}
      <div className="stp-stars">
        {Array.from({ length: tower.maxLevel }, (_, i) => (
          <div key={i} className={`stp-star ${i < tower.level ? 'filled' : ''}`}>★</div>
        ))}
      </div>

      {/* Stats */}
      <div className="stp-stats-grid">
        <StatItem label="Damage"  value={tower.damage}          unit=""     icon="⚔️"    color="#f87171" />
        <StatItem label="Range"   value={tower.range}           unit="px"   icon="🎯"    color="#60a5fa" />
        <StatItem label="Fire Rate" value={tower.fireRate.toFixed(1)} unit="/s" icon="⚡" color="#4ade80" />
        {tower.chainCount > 0 && (
          <StatItem label="Chain" value={tower.chainCount} unit="" icon="🔗" color="#c084fc" />
        )}
        {tower.splashRadius > 0 && (
          <StatItem label="Splash" value={tower.splashRadius} unit="px" icon="💥" color="#fb923c" />
        )}
      </div>

      {/* Next upgrade preview */}
      {nextUpg && (
        <div className="stp-upgrade-preview">
          <div className="stp-upgrade-label">Next upgrade</div>
          <div className="stp-upgrade-deltas">
            {nextUpg.damage    && <span className="upg-delta">⚔️ +{nextUpg.damage - tower.damage}</span>}
            {nextUpg.range     && <span className="upg-delta">🎯 +{nextUpg.range - tower.range}</span>}
            {nextUpg.fireRate  && <span className="upg-delta">⚡ +{(nextUpg.fireRate - tower.fireRate).toFixed(1)}</span>}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="stp-actions">
        {!maxed ? (
          <button
            className={`stp-btn upgrade-btn ${!canUpgrade ? 'stp-btn-disabled' : ''}`}
            onClick={canUpgrade ? onUpgrade : undefined}
            disabled={!canUpgrade}
          >
            <ArrowUp size={13} />
            Upgrade
            <span className="stp-btn-cost">💰 {upgradeCost}</span>
          </button>
        ) : (
          <div className="stp-maxed">✦ MAX LEVEL</div>
        )}
        <button className="stp-btn sell-btn" onClick={onSell}>
          <DollarSign size={13} />
          Sell
          <span className="stp-btn-cost">💰 {sellValue}</span>
        </button>
      </div>
    </div>
  );
}

function StatItem({ label, value, unit, icon, color }) {
  return (
    <div className="stp-stat-item">
      <span className="stp-stat-icon">{icon}</span>
      <span className="stp-stat-label">{label}</span>
      <span className="stp-stat-value" style={{ color }}>{value}{unit}</span>
    </div>
  );
}
