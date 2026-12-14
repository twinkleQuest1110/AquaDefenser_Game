// ============================================================
//  AQUA GUARDIANS – LocalStorage persistence  (v2)
// ============================================================

const KEYS = {
  BEST_SCORE:    'ag_best_score',
  SETTINGS:      'ag_settings',
  STATS:         'ag_stats',
  PLAYER_NAME:   'ag_player_name',
  DIFFICULTY:    'ag_difficulty',
  SESSION_STATS: 'ag_session_stats', // last-game stats for results screen
};

// ── Player name ──────────────────────────────────────────────
export function getPlayerName() {
  return localStorage.getItem(KEYS.PLAYER_NAME) || '';
}

export function savePlayerName(name) {
  localStorage.setItem(KEYS.PLAYER_NAME, name.trim());
}

export function hasPlayerName() {
  const n = getPlayerName();
  return n.length > 0;
}

// ── Best score ───────────────────────────────────────────────
export function getBestScore() {
  return parseInt(localStorage.getItem(KEYS.BEST_SCORE) || '0', 10);
}

export function saveBestScore(score) {
  const current = getBestScore();
  if (score > current) {
    localStorage.setItem(KEYS.BEST_SCORE, String(score));
    return true;
  }
  return false;
}

// ── Settings ─────────────────────────────────────────────────
export function getSettings() {
  try {
    const raw = localStorage.getItem(KEYS.SETTINGS);
    return raw ? JSON.parse(raw) : defaultSettings();
  } catch {
    return defaultSettings();
  }
}

export function saveSettings(settings) {
  localStorage.setItem(KEYS.SETTINGS, JSON.stringify(settings));
}

function defaultSettings() {
  return { soundEnabled: true, musicEnabled: false };
}

// ── Difficulty ───────────────────────────────────────────────
export function getDifficulty() {
  return localStorage.getItem(KEYS.DIFFICULTY) || 'NORMAL';
}

export function saveDifficulty(diff) {
  localStorage.setItem(KEYS.DIFFICULTY, diff);
}

// ── Lifetime stats ───────────────────────────────────────────
export function getStats() {
  try {
    const raw = localStorage.getItem(KEYS.STATS);
    return raw ? JSON.parse(raw) : defaultStats();
  } catch {
    return defaultStats();
  }
}

export function saveStats(stats) {
  localStorage.setItem(KEYS.STATS, JSON.stringify(stats));
}

function defaultStats() {
  return {
    gamesPlayed:     0,
    gamesWon:        0,
    enemiesDefeated: 0,
    wavesCompleted:  0,
    totalScore:      0,
  };
}

export function incrementStat(key, amount = 1) {
  const stats = getStats();
  stats[key] = (stats[key] || 0) + amount;
  saveStats(stats);
}

// ── Session / last-game stats (for results screen) ───────────
export function saveSessionStats(data) {
  localStorage.setItem(KEYS.SESSION_STATS, JSON.stringify(data));
}

export function getSessionStats() {
  try {
    const raw = localStorage.getItem(KEYS.SESSION_STATS);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
