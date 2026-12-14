// ============================================================
//  AQUA GUARDIANS – Game Constants
// ============================================================

export const CANVAS_WIDTH  = 1100;
export const CANVAS_HEIGHT = 680;
export const CELL_SIZE     = 55;
export const COLS = Math.floor(CANVAS_WIDTH  / CELL_SIZE); // 20
export const ROWS = Math.floor(CANVAS_HEIGHT / CELL_SIZE); // 12

// Central tower sits in the middle column of the last path row
export const CENTER_COL = Math.floor(COLS / 2);  // 10
export const CENTER_ROW = Math.floor(ROWS / 2);  // 6

// ── Path definition (tile indices [col, row]) ───────────────
// Three converging paths that all end at the central tower cell
export const PATHS = [
  // Path A – top-left entry
  [
    [0,1],[1,1],[2,1],[3,1],[4,1],[4,2],[4,3],[4,4],[4,5],
    [5,5],[6,5],[7,5],[8,5],[9,5],[10,5],[10,6]
  ],
  // Path B – top-right entry
  [
    [19,1],[18,1],[17,1],[16,1],[15,1],[15,2],[15,3],[15,4],[15,5],
    [14,5],[13,5],[12,5],[11,5],[10,5],[10,6]
  ],
  // Path C – bottom entry
  [
    [10,11],[10,10],[10,9],[10,8],[10,7],[10,6]
  ],
];

// Set of all path tiles for quick lookup (key = "col,row")
export const PATH_SET = new Set(
  PATHS.flatMap(p => p.map(([c,r]) => `${c},${r}`))
);

// Central tower tile
export const TOWER_TILE = { col: CENTER_COL, row: CENTER_ROW };

// ── Enemy types ──────────────────────────────────────────────
export const ENEMY_TYPES = {
  REEF_CRAWLER: {
    id: 'REEF_CRAWLER',
    name: 'Reef Crawler',
    baseHp: 60,
    speed: 0.6,
    reward: 10,
    damage: 8,
    color: '#4ade80',
    glowColor: '#22c55e',
    size: 14,
    shape: 'crab',
  },
  SHADOW_EEL: {
    id: 'SHADOW_EEL',
    name: 'Shadow Eel',
    baseHp: 40,
    speed: 1.6,
    reward: 15,
    damage: 6,
    color: '#a855f7',
    glowColor: '#7c3aed',
    size: 12,
    shape: 'eel',
  },
  ARMORED_CRAB: {
    id: 'ARMORED_CRAB',
    name: 'Armored Crab',
    baseHp: 180,
    speed: 0.45,
    reward: 25,
    damage: 15,
    color: '#f97316',
    glowColor: '#ea580c',
    size: 18,
    shape: 'crab',
  },
  VENOM_JELLYFISH: {
    id: 'VENOM_JELLYFISH',
    name: 'Venom Jellyfish',
    baseHp: 90,
    speed: 0.9,
    reward: 20,
    damage: 12,
    color: '#ec4899',
    glowColor: '#db2777',
    size: 16,
    shape: 'jellyfish',
  },
  ABYSSAL_LEVIATHAN: {
    id: 'ABYSSAL_LEVIATHAN',
    name: 'Abyssal Leviathan',
    baseHp: 500,
    speed: 0.35,
    reward: 100,
    damage: 40,
    color: '#06b6d4',
    glowColor: '#0891b2',
    size: 26,
    shape: 'leviathan',
    isBoss: true,
  },
};

// ── Defense tower types ──────────────────────────────────────
export const TOWER_TYPES = {
  CORAL_SHOOTER: {
    id: 'CORAL_SHOOTER',
    name: 'Coral Shooter',
    description: 'Basic projectile tower',
    cost: 75,
    damage: 20,
    range: 130,
    fireRate: 1.2,   // shots per second
    projectileSpeed: 300,
    projectileColor: '#34d399',
    color: '#059669',
    glowColor: '#10b981',
    icon: '🪸',
    upgrades: [
      { damage: 30, range: 140, fireRate: 1.5, cost: 60 },
      { damage: 50, range: 160, fireRate: 2.0, cost: 100 },
      { damage: 80, range: 180, fireRate: 2.5, cost: 160 },
    ],
  },
  BUBBLE_BLASTER: {
    id: 'BUBBLE_BLASTER',
    name: 'Bubble Blaster',
    description: 'Explosive area-of-effect bubbles',
    cost: 110,
    damage: 35,
    range: 110,
    fireRate: 0.7,
    projectileSpeed: 220,
    projectileColor: '#7dd3fc',
    color: '#0284c7',
    glowColor: '#38bdf8',
    icon: '💧',
    splashRadius: 45,
    upgrades: [
      { damage: 55, range: 120, fireRate: 0.9, cost: 90 },
      { damage: 85, range: 135, fireRate: 1.2, cost: 140 },
      { damage: 130, range: 155, fireRate: 1.5, cost: 200 },
    ],
  },
  ELECTRIC_TURRET: {
    id: 'ELECTRIC_TURRET',
    name: 'Electric Turret',
    description: 'Chain lightning hits multiple enemies',
    cost: 150,
    damage: 25,
    range: 150,
    fireRate: 0.8,
    projectileSpeed: 400,
    projectileColor: '#fbbf24',
    color: '#d97706',
    glowColor: '#f59e0b',
    icon: '⚡',
    chainCount: 3,
    upgrades: [
      { damage: 40, range: 165, fireRate: 1.0, chainCount: 4, cost: 120 },
      { damage: 65, range: 185, fireRate: 1.3, chainCount: 5, cost: 180 },
      { damage: 100, range: 210, fireRate: 1.6, chainCount: 6, cost: 260 },
    ],
  },
  HARPOON_LAUNCHER: {
    id: 'HARPOON_LAUNCHER',
    name: 'Harpoon Launcher',
    description: 'High damage, slow fire rate',
    cost: 130,
    damage: 80,
    range: 200,
    fireRate: 0.4,
    projectileSpeed: 500,
    projectileColor: '#f43f5e',
    color: '#be123c',
    glowColor: '#fb7185',
    icon: '🔱',
    upgrades: [
      { damage: 130, range: 220, fireRate: 0.55, cost: 110 },
      { damage: 200, range: 240, fireRate: 0.70, cost: 170 },
      { damage: 300, range: 265, fireRate: 0.90, cost: 240 },
    ],
  },
};

// ── Wave definitions ─────────────────────────────────────────
// Each entry: { type, count, pathIndex (0/1/2 or null=random), interval(ms) }
export const WAVE_DEFINITIONS = [
  // Wave 1
  {
    enemies: [
      { type: 'REEF_CRAWLER', count: 6, pathIndex: null, interval: 1200 },
    ],
    reward: 30,
    name: 'The First Surge',
  },
  // Wave 2
  {
    enemies: [
      { type: 'REEF_CRAWLER', count: 8,  pathIndex: null, interval: 1000 },
      { type: 'SHADOW_EEL',   count: 3,  pathIndex: null, interval: 800  },
    ],
    reward: 40,
    name: 'Speed Demons',
  },
  // Wave 3
  {
    enemies: [
      { type: 'ARMORED_CRAB',   count: 4, pathIndex: null, interval: 1400 },
      { type: 'REEF_CRAWLER',   count: 6, pathIndex: null, interval: 900  },
    ],
    reward: 50,
    name: 'Hard Shells',
  },
  // Wave 4
  {
    enemies: [
      { type: 'SHADOW_EEL',     count: 8,  pathIndex: null, interval: 700 },
      { type: 'VENOM_JELLYFISH',count: 4,  pathIndex: null, interval: 1100 },
    ],
    reward: 60,
    name: 'Toxic Tide',
  },
  // Wave 5 – Mini boss
  {
    enemies: [
      { type: 'ARMORED_CRAB',      count: 6, pathIndex: null, interval: 1200 },
      { type: 'ABYSSAL_LEVIATHAN', count: 1, pathIndex: 2,    interval: 2000 },
    ],
    reward: 100,
    name: 'Leviathan Awakens',
    hasBoss: true,
  },
  // Wave 6
  {
    enemies: [
      { type: 'REEF_CRAWLER',   count: 10, pathIndex: null, interval: 800 },
      { type: 'SHADOW_EEL',     count: 6,  pathIndex: null, interval: 700 },
      { type: 'ARMORED_CRAB',   count: 4,  pathIndex: null, interval: 1300 },
    ],
    reward: 70,
    name: 'The Swarm',
  },
  // Wave 7
  {
    enemies: [
      { type: 'VENOM_JELLYFISH',count: 8,  pathIndex: null, interval: 900 },
      { type: 'ARMORED_CRAB',   count: 6,  pathIndex: null, interval: 1200 },
    ],
    reward: 80,
    name: 'Venom Cloud',
  },
  // Wave 8
  {
    enemies: [
      { type: 'SHADOW_EEL',        count: 12, pathIndex: null, interval: 600 },
      { type: 'VENOM_JELLYFISH',   count: 8,  pathIndex: null, interval: 800 },
      { type: 'ABYSSAL_LEVIATHAN', count: 1,  pathIndex: 0,    interval: 3000 },
    ],
    reward: 120,
    name: 'Dark Waters',
    hasBoss: true,
  },
  // Wave 9
  {
    enemies: [
      { type: 'ARMORED_CRAB',   count: 8,  pathIndex: null, interval: 1000 },
      { type: 'SHADOW_EEL',     count: 10, pathIndex: null, interval: 600  },
      { type: 'VENOM_JELLYFISH',count: 8,  pathIndex: null, interval: 800  },
    ],
    reward: 100,
    name: 'The Deep Push',
  },
  // Wave 10 – Final boss
  {
    enemies: [
      { type: 'REEF_CRAWLER',      count: 12, pathIndex: 0,    interval: 700  },
      { type: 'SHADOW_EEL',        count: 10, pathIndex: 1,    interval: 600  },
      { type: 'ARMORED_CRAB',      count: 8,  pathIndex: 2,    interval: 1000 },
      { type: 'ABYSSAL_LEVIATHAN', count: 2,  pathIndex: null, interval: 4000 },
    ],
    reward: 200,
    name: 'Abyss Unleashed',
    hasBoss: true,
  },
];

export const TOTAL_WAVES = WAVE_DEFINITIONS.length;

// ── Economy ──────────────────────────────────────────────────
export const STARTING_COINS = 200;
export const SELL_RATIO     = 0.6;   // 60 % of total spent

// ── Game states ──────────────────────────────────────────────
export const GAME_STATE = {
  WELCOME:     'WELCOME',
  MENU:        'MENU',
  DIFFICULTY:  'DIFFICULTY',
  PLAYING:     'PLAYING',
  PAUSED:      'PAUSED',
  GAME_OVER:   'GAME_OVER',
  VICTORY:     'VICTORY',
  INSTRUCTIONS:'INSTRUCTIONS',
  SETTINGS:    'SETTINGS',
};

// ── Difficulty multipliers ────────────────────────────────────
export const DIFFICULTY = {
  EASY: {
    id:          'EASY',
    label:       'Easy',
    emoji:       '🐠',
    description: 'Relaxed waves, reduced enemy HP and speed. Perfect for learning.',
    hpMult:      0.65,
    speedMult:   0.75,
    rewardMult:  1.3,
    startCoins:  280,
    color:       '#22c55e',
    glowColor:   'rgba(34,197,94,0.3)',
  },
  NORMAL: {
    id:          'NORMAL',
    label:       'Normal',
    emoji:       '🦈',
    description: 'Balanced challenge. The intended experience.',
    hpMult:      1.0,
    speedMult:   1.0,
    rewardMult:  1.0,
    startCoins:  200,
    color:       '#00e5ff',
    glowColor:   'rgba(0,229,255,0.3)',
  },
  HARD: {
    id:          'HARD',
    label:       'Hard',
    emoji:       '🦑',
    description: 'Brutal waves. Enemies are faster, tougher and merciless.',
    hpMult:      1.6,
    speedMult:   1.35,
    rewardMult:  0.8,
    startCoins:  150,
    color:       '#f97316',
    glowColor:   'rgba(249,115,22,0.3)',
  },
};

// ── Central ocean tower ──────────────────────────────────────
export const OCEAN_TOWER_MAX_HP = 100;

// ── Particle config ──────────────────────────────────────────
export const MAX_BUBBLES = 60;
