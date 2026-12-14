import { useEffect, useCallback } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants.js';
import GameHUD from './GameHUD.jsx';
import TowerPanel from './TowerPanel.jsx';
import { useRef } from 'react';

export default function GameScreen({
  engineRef, initEngine,
  playerName, difficultyId,
  coins, oceanHp, wave, score,
  speed, paused, settings,
  waveInfo,
  placingType, selectedTower,
  onPause, onSpeed, onToggleSound,
  onBeginPlacing, onCancelPlacing,
  onUpgrade, onSell,
  onSkipCountdown,
  syncSelectedTower,
}) {
  const canvasRef = useRef(null);

  // ── Mount canvas & start engine ──────────────────────────
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || engineRef.current) return;

    initEngine(canvas);
    engineRef.current?.start();

    return () => {
      engineRef.current?.stop();
      engineRef.current = null;
    };
  }, []); // eslint-disable-line

  // ── Canvas mouse events ──────────────────────────────────
  const getCanvasPos = useCallback((e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect   = canvas.getBoundingClientRect();
    const scaleX = CANVAS_WIDTH  / rect.width;
    const scaleY = CANVAS_HEIGHT / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top)  * scaleY,
    };
  }, []);

  const handleCanvasClick = useCallback((e) => {
    if (!engineRef.current) return;
    const { x, y } = getCanvasPos(e);
    engineRef.current.handleClick(x, y);
    syncSelectedTower();
  }, [getCanvasPos, syncSelectedTower]);

  const handleMouseMove = useCallback((e) => {
    if (!engineRef.current) return;
    const { x, y } = getCanvasPos(e);
    engineRef.current.handleHover(x, y);
  }, [getCanvasPos]);

  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    onCancelPlacing();
  }, [onCancelPlacing]);

  const safeWaveInfo = waveInfo ?? {
    current: wave, total: 10,
    state: 'IN_PROGRESS', countdown: 0, label: '',
  };

  return (
    <div className="game-screen">
      <GameHUD
        playerName={playerName}
        difficultyId={difficultyId}
        wave={wave}
        oceanHp={oceanHp}
        coins={coins}
        score={score}
        enemyCount={engineRef.current?.enemyCount ?? 0}
        speed={speed}
        paused={paused}
        settings={settings}
        waveInfo={safeWaveInfo}
        onPause={onPause}
        onSpeed={onSpeed}
        onToggleSound={onToggleSound}
        onSkipCountdown={onSkipCountdown}
      />

      <div className="canvas-wrapper">
        <canvas
          ref={canvasRef}
          width={CANVAS_WIDTH}
          height={CANVAS_HEIGHT}
          className="game-canvas"
          onClick={handleCanvasClick}
          onMouseMove={handleMouseMove}
          onContextMenu={handleContextMenu}
        />
      </div>

      <TowerPanel
        coins={coins}
        placingType={placingType}
        selectedTower={selectedTower}
        onSelect={onBeginPlacing}
        onCancel={onCancelPlacing}
        onUpgrade={onUpgrade}
        onSell={onSell}
      />
    </div>
  );
}
