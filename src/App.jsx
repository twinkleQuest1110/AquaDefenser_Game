import { useEffect, useRef, useCallback } from 'react';
import { GAME_STATE } from './utils/constants.js';
import { useGame } from './hooks/useGame.js';
import { audioEngine } from './utils/audio.js';

import WelcomeScreen   from './components/WelcomeScreen.jsx';
import MainMenu        from './components/MainMenu.jsx';
import DifficultyScreen from './components/DifficultyScreen.jsx';
import GameScreen      from './components/GameScreen.jsx';
import GameOver        from './components/GameOver.jsx';
import VictoryScreen   from './components/VictoryScreen.jsx';
import PauseScreen     from './components/PauseScreen.jsx';
import Instructions    from './components/Instructions.jsx';
import SettingsScreen  from './components/SettingsScreen.jsx';

export default function App() {
  const game = useGame();

  const {
    gameState, setGameState,
    coins, oceanHp, wave, score, finalScore,
    speed, paused, settings, bestScore,
    selectedTower, placingType,
    playerName, difficultyId,
    engineRef,
    startGame, pauseGame, setSpeed,
    beginPlacing, cancelPlacing,
    upgradeTower, sellTower,
    skipCountdown, updateSettings,
    syncSelectedTower, initEngine,
    commitPlayerName, chooseDifficulty,
  } = game;

  // ── Keyboard shortcuts ─────────────────────────────────────
  useEffect(() => {
    const onKey = (e) => {
      if (gameState !== GAME_STATE.PLAYING && gameState !== GAME_STATE.PAUSED) return;
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') pauseGame();
      if (e.key === ' ') { e.preventDefault(); skipCountdown(); }
      if (e.key === '1' || e.key === '2') setSpeed(Number(e.key));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameState, pauseGame, skipCountdown, setSpeed]);

  // ── Handlers ───────────────────────────────────────────────
  const handleToggleSound = useCallback(() => {
    updateSettings({ ...settings, soundEnabled: !settings.soundEnabled });
  }, [settings, updateSettings]);

  const stopAndGoMenu = useCallback(() => {
    if (engineRef.current) { engineRef.current.stop(); engineRef.current = null; }
    setGameState(GAME_STATE.MENU);
  }, [engineRef, setGameState]);

  const handleRestart = useCallback(() => {
    if (engineRef.current) { engineRef.current.stop(); engineRef.current = null; }
    startGame();
  }, [engineRef, startGame]);

  // Welcome → Menu
  const handleWelcomeContinue = useCallback((name) => {
    audioEngine.resume();
    audioEngine.playConfirm();
    commitPlayerName(name);
    setGameState(GAME_STATE.MENU);
  }, [commitPlayerName, setGameState]);

  // Menu → Difficulty
  const handlePlay = useCallback(() => {
    setGameState(GAME_STATE.DIFFICULTY);
  }, [setGameState]);

  // Difficulty → start game
  const handleDifficultySelect = useCallback((id) => {
    chooseDifficulty(id);
  }, [chooseDifficulty]);

  const handleStartBattle = useCallback(() => {
    audioEngine.resume();
    if (engineRef.current) { engineRef.current.stop(); engineRef.current = null; }
    startGame();
  }, [engineRef, startGame]);

  const waveInfo = engineRef.current?.waveInfo ?? null;

  return (
    <div className="app-root">

      {/* Welcome / Name entry */}
      {gameState === GAME_STATE.WELCOME && (
        <WelcomeScreen
          savedName={playerName}
          onContinue={handleWelcomeContinue}
        />
      )}

      {/* Main menu */}
      {gameState === GAME_STATE.MENU && (
        <MainMenu
          playerName={playerName}
          bestScore={bestScore}
          difficultyId={difficultyId}
          onPlay={handlePlay}
          onInstructions={() => setGameState(GAME_STATE.INSTRUCTIONS)}
          onSettings={() => setGameState(GAME_STATE.SETTINGS)}
          onChangePlayer={() => setGameState(GAME_STATE.WELCOME)}
        />
      )}

      {/* Instructions */}
      {gameState === GAME_STATE.INSTRUCTIONS && (
        <Instructions onBack={() => setGameState(GAME_STATE.MENU)} />
      )}

      {/* Settings */}
      {gameState === GAME_STATE.SETTINGS && (
        <SettingsScreen
          settings={settings}
          onSave={updateSettings}
          onBack={() => setGameState(GAME_STATE.MENU)}
        />
      )}

      {/* Difficulty selection */}
      {gameState === GAME_STATE.DIFFICULTY && (
        <DifficultyScreen
          playerName={playerName}
          currentDiff={difficultyId}
          onSelect={(id) => { handleDifficultySelect(id); handleStartBattle(); }}
          onBack={() => setGameState(GAME_STATE.MENU)}
        />
      )}

      {/* Game + Pause overlay */}
      {(gameState === GAME_STATE.PLAYING || gameState === GAME_STATE.PAUSED) && (
        <>
          <GameScreen
            engineRef={engineRef}
            initEngine={initEngine}
            playerName={playerName}
            difficultyId={difficultyId}
            coins={coins}
            oceanHp={oceanHp}
            wave={wave}
            score={score}
            speed={speed}
            paused={paused}
            settings={settings}
            waveInfo={waveInfo}
            placingType={placingType}
            selectedTower={selectedTower}
            onPause={pauseGame}
            onSpeed={setSpeed}
            onToggleSound={handleToggleSound}
            onBeginPlacing={beginPlacing}
            onCancelPlacing={cancelPlacing}
            onUpgrade={upgradeTower}
            onSell={sellTower}
            onSkipCountdown={skipCountdown}
            syncSelectedTower={syncSelectedTower}
          />
          {gameState === GAME_STATE.PAUSED && (
            <PauseScreen
              playerName={playerName}
              difficultyId={difficultyId}
              score={score}
              wave={wave}
              onResume={pauseGame}
              onMenu={stopAndGoMenu}
            />
          )}
        </>
      )}

      {/* Game Over results */}
      {gameState === GAME_STATE.GAME_OVER && (
        <GameOver
          playerName={playerName}
          score={finalScore}
          bestScore={bestScore}
          onRestart={handleRestart}
          onMenu={() => setGameState(GAME_STATE.MENU)}
        />
      )}

      {/* Victory results */}
      {gameState === GAME_STATE.VICTORY && (
        <VictoryScreen
          playerName={playerName}
          score={finalScore}
          bestScore={bestScore}
          onRestart={handleRestart}
          onMenu={() => setGameState(GAME_STATE.MENU)}
        />
      )}

    </div>
  );
}
