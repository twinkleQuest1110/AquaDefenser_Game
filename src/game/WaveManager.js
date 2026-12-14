// ============================================================
//  AQUA GUARDIANS – Wave Manager
// ============================================================
import { WAVE_DEFINITIONS, TOTAL_WAVES, PATHS } from '../utils/constants.js';
import { randInt } from '../utils/helpers.js';
import { Enemy } from './Enemy.js';

export const WAVE_STATE = {
  COUNTDOWN: 'COUNTDOWN',
  SPAWNING:  'SPAWNING',
  IN_PROGRESS:'IN_PROGRESS',
  COMPLETE:  'COMPLETE',
  ALL_DONE:  'ALL_DONE',
};

export class WaveManager {
  constructor(difficultyMults = { hpMult: 1, speedMult: 1, rewardMult: 1 }) {
    this.diffMults     = difficultyMults;
    this.currentWave   = 0;    // 0-indexed, starts at -1 before first wave
    this.state         = WAVE_STATE.COUNTDOWN;
    this.countdown     = 5;    // seconds before first wave
    this.spawnQueue    = [];   // { type, pathIndex, delay } remaining to spawn
    this.spawnTimer    = 0;
    this.activeEnemies = 0;    // enemies still alive / on field
    this.waveReward    = 0;
    this.totalWaves    = TOTAL_WAVES;
    this._rewardGiven  = false;
  }

  /** dt in seconds; returns array of new Enemy objects */
  update(dt, enemies) {
    const newEnemies = [];

    if (this.state === WAVE_STATE.COUNTDOWN) {
      this.countdown -= dt;
      if (this.countdown <= 0) {
        this._startWave();
      }
      return newEnemies;
    }

    if (this.state === WAVE_STATE.SPAWNING) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.spawnQueue.length > 0) {
        const entry = this.spawnQueue.shift();
        const enemy = new Enemy(entry.type, entry.pathIndex, this.currentWave + 1, this.diffMults);
        newEnemies.push(enemy);
        this.activeEnemies++;
        this.spawnTimer = this.spawnQueue.length > 0 ? this.spawnQueue[0].delay / 1000 : 0;
      }
      if (this.spawnQueue.length === 0) {
        this.state = WAVE_STATE.IN_PROGRESS;
      }
    }

    if (this.state === WAVE_STATE.IN_PROGRESS) {
      // Count living enemies (passed in)
      const alive = enemies.filter(e => !e.dead && !e.reachedEnd).length;
      if (alive === 0 && this.spawnQueue.length === 0) {
        this._completeWave();
      }
    }

    return newEnemies;
  }

  _startWave() {
    if (this.currentWave >= TOTAL_WAVES) {
      this.state = WAVE_STATE.ALL_DONE;
      return;
    }

    const waveDef = WAVE_DEFINITIONS[this.currentWave];
    this.waveReward = waveDef.reward;
    this.spawnQueue = [];
    this.activeEnemies = 0;

    for (const group of waveDef.enemies) {
      for (let i = 0; i < group.count; i++) {
        const pathIdx = group.pathIndex !== null
          ? group.pathIndex
          : randInt(0, PATHS.length - 1);
        this.spawnQueue.push({ type: group.type, pathIndex: pathIdx, delay: group.interval });
      }
    }

    // Shuffle for variety but keep boss entries later
    this._sortQueue();

    this.state      = WAVE_STATE.SPAWNING;
    this.spawnTimer = 0;
  }

  _sortQueue() {
    // Non-boss first, then boss; shuffle within each group
    const normals = this.spawnQueue.filter(e => e.type !== 'ABYSSAL_LEVIATHAN');
    const bosses  = this.spawnQueue.filter(e => e.type === 'ABYSSAL_LEVIATHAN');
    for (let i = normals.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [normals[i], normals[j]] = [normals[j], normals[i]];
    }
    this.spawnQueue = [...normals, ...bosses];
  }

  _completeWave() {
    this.state = WAVE_STATE.COMPLETE;
    this.currentWave++;
    if (this.currentWave >= TOTAL_WAVES) {
      this.state = WAVE_STATE.ALL_DONE;
    } else {
      this.countdown = 8;
    }
  }

  startNextWave() {
    if (this.state === WAVE_STATE.COMPLETE) {
      this.state = WAVE_STATE.COUNTDOWN;
    }
  }

  skipCountdown() {
    if (this.state === WAVE_STATE.COUNTDOWN) {
      this.countdown = 0;
    }
  }

  get displayWave() {
    return this.currentWave + 1;
  }

  get waveLabel() {
    if (this.currentWave < TOTAL_WAVES) {
      return WAVE_DEFINITIONS[this.currentWave]?.name || `Wave ${this.displayWave}`;
    }
    return 'All Waves Complete';
  }

  get isCountingDown() {
    return this.state === WAVE_STATE.COUNTDOWN;
  }

  get isComplete() {
    return this.state === WAVE_STATE.ALL_DONE;
  }
}
