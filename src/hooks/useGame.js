// ============================================================
//  AQUA GUARDIANS – useGame React hook  (v2)
// ============================================================
import { useState, useRef, useCallback } from 'react';
import {
  GAME_STATE, OCEAN_TOWER_MAX_HP, STARTING_COINS, TOTAL_WAVES, DIFFICULTY,
} from '../utils/constants.js';
import { GameEngine } from '../game/GameEngine.js';
import {
  getBestScore, saveBestScore, getSettings, saveSettings,
  incrementStat,
  getPlayerName, savePlayerName, hasPlayerName,
  getDifficulty, saveDifficulty,
  saveSessionStats,
} from '../utils/storage.js';
import { audioEngine } from '../utils/audio.js';

export function useGame() {
  // ── Screen state ──────────────────────────────────────────
  const [gameState, setGameState] = useState(
    hasPlayerName() ? GAME_STATE.MENU : GAME_STATE.WELCOME
  );

  // ── Player ────────────────────────────────────────────────
  const [playerName,    setPlayerNameState] = useState(getPlayerName());
  const [difficultyId,  setDifficultyId]    = useState(getDifficulty());

  // ── Live game state ───────────────────────────────────────
  const [coins,      setCoins]      = useState(STARTING_COINS);
  const [oceanHp,    setOceanHp]    = useState(OCEAN_TOWER_MAX_HP);
  const [wave,       setWave]       = useState(1);
  const [score,      setScore]      = useState(0);
  const [speed,      setSpeedState] = useState(1);
  const [paused,     setPausedState]= useState(false);

  // ── Persistent ───────────────────────────────────────────
  const [settings,   setSettingsState] = useState(getSettings());
  const [bestScore,  setBestScore]     = useState(getBestScore());
  const [finalScore, setFinalScore]    = useState(0);

  // ── UI selection state ────────────────────────────────────
  const [selectedTower, setSelectedTower] = useState(null);
  const [placingType,   setPlacingType]   = useState(null);

  const engineRef = useRef(null);
  const canvasRef = useRef(null);

  // ── Wire canvas → engine ──────────────────────────────────
  const initEngine = useCallback((canvas) => {
    if (!canvas) return;
    canvasRef.current = canvas;

    const diff    = DIFFICULTY[difficultyId] || DIFFICULTY.NORMAL;
    const engine  = new GameEngine(
      canvas,
      {
        onCoinsChange: (c)  => setCoins(c),
        onHpChange:    (hp) => setOceanHp(hp),
        onWaveChange:  (w)  => setWave(w),
        onScoreChange: (s)  => setScore(s),
        onGameOver:    (s)  => {
          const eng = engineRef.current;
          const sessionData = {
            score:            s,
            wavesCompleted:   eng?.wavesCompleted ?? 0,
            enemiesDefeated:  eng?.enemiesDefeated ?? 0,
            oceanHpRemaining: eng?.oceanHp ?? 0,
            difficulty:       difficultyId,
            outcome:          'defeat',
          };
          saveSessionStats(sessionData);
          setFinalScore(s);
          const isNewBest = saveBestScore(s);
          if (isNewBest) setBestScore(s);
          incrementStat('gamesPlayed');
          incrementStat('enemiesDefeated', eng?.enemiesDefeated ?? 0);
          setGameState(GAME_STATE.GAME_OVER);
        },
        onVictory:     (s)  => {
          const eng = engineRef.current;
          const sessionData = {
            score:            s,
            wavesCompleted:   TOTAL_WAVES,
            enemiesDefeated:  eng?.enemiesDefeated ?? 0,
            oceanHpRemaining: eng?.oceanHp ?? 0,
            difficulty:       difficultyId,
            outcome:          'victory',
          };
          saveSessionStats(sessionData);
          setFinalScore(s);
          const isNewBest = saveBestScore(s);
          if (isNewBest) setBestScore(s);
          incrementStat('gamesPlayed');
          incrementStat('gamesWon');
          incrementStat('wavesCompleted', TOTAL_WAVES);
          incrementStat('enemiesDefeated', eng?.enemiesDefeated ?? 0);
          incrementStat('totalScore', s);
          setGameState(GAME_STATE.VICTORY);
        },
      },
      {
        difficultyMults: {
          hpMult:     diff.hpMult,
          speedMult:  diff.speedMult,
          rewardMult: diff.rewardMult,
        },
        startCoins: diff.startCoins,
      }
    );

    engineRef.current = engine;
    // Apply current sound setting to new engine
    engine.setSoundEnabled(getSettings().soundEnabled);
  }, [difficultyId]); // eslint-disable-line

  // ── Player name ───────────────────────────────────────────
  const commitPlayerName = useCallback((name) => {
    const trimmed = name.trim();
    if (!trimmed) return false;
    savePlayerName(trimmed);
    setPlayerNameState(trimmed);
    return true;
  }, []);

  // ── Difficulty ────────────────────────────────────────────
  const chooseDifficulty = useCallback((id) => {
    saveDifficulty(id);
    setDifficultyId(id);
  }, []);

  // ── Game controls ─────────────────────────────────────────
  const startGame = useCallback(() => {
    setCoins((DIFFICULTY[difficultyId] || DIFFICULTY.NORMAL).startCoins);
    setOceanHp(OCEAN_TOWER_MAX_HP);
    setWave(1);
    setScore(0);
    setFinalScore(0);
    setSelectedTower(null);
    setPlacingType(null);
    setSpeedState(1);
    setPausedState(false);
    setGameState(GAME_STATE.PLAYING);
  }, [difficultyId]);

  const pauseGame = useCallback(() => {
    if (!engineRef.current) return;
    const newPaused = !paused;
    engineRef.current.setPaused(newPaused);
    setPausedState(newPaused);
    setGameState(newPaused ? GAME_STATE.PAUSED : GAME_STATE.PLAYING);
  }, [paused]);

  const setSpeed = useCallback((s) => {
    if (!engineRef.current) return;
    engineRef.current.setSpeed(s);
    setSpeedState(s);
  }, []);

  const beginPlacing = useCallback((typeId) => {
    if (!engineRef.current) return;
    engineRef.current.beginPlacing(typeId);
    setPlacingType(typeId);
    setSelectedTower(null);
  }, []);

  const cancelPlacing = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.cancelPlacing();
    setPlacingType(null);
  }, []);

  const upgradeTower = useCallback((towerId) => {
    if (!engineRef.current) return false;
    return engineRef.current.upgradeTower(towerId);
  }, []);

  const sellTower = useCallback((towerId) => {
    if (!engineRef.current) return 0;
    const val = engineRef.current.sellTower(towerId);
    setSelectedTower(null);
    return val;
  }, []);

  const skipCountdown = useCallback(() => {
    if (!engineRef.current) return;
    engineRef.current.skipCountdown();
  }, []);

  const updateSettings = useCallback((newSettings) => {
    setSettingsState(newSettings);
    saveSettings(newSettings);
    // Keep engine in sync when sound is toggled mid-game
    if (engineRef.current) {
      engineRef.current.setSoundEnabled(newSettings.soundEnabled);
    }
    audioEngine.setEnabled(newSettings.soundEnabled);
  }, []);

  const syncSelectedTower = useCallback(() => {
    if (!engineRef.current) return;
    setSelectedTower(engineRef.current.selectedTower);
  }, []);

  return {
    // State
    gameState, coins, oceanHp, wave, score, speed, paused,
    settings, bestScore, finalScore, selectedTower, placingType,
    playerName, difficultyId,
    // Refs
    engineRef, canvasRef,
    // Actions
    initEngine, startGame, pauseGame, setSpeed,
    beginPlacing, cancelPlacing, upgradeTower, sellTower,
    skipCountdown, updateSettings, syncSelectedTower,
    setGameState, commitPlayerName, chooseDifficulty,
  };
}
