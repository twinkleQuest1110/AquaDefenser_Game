import { useEffect, useCallback, useRef } from 'react';
import { CANVAS_WIDTH, CANVAS_HEIGHT } from '../utils/constants.js';
import GameHUD from './GameHUD.jsx';
import TowerPanel from './TowerPanel.jsx';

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

  // ── Coordinate scaling (canvas logical vs CSS size) ──────
  const getCanvasPos = useCallback((clientX, clientY) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect   = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left)  * (CANVAS_WIDTH  / rect.width),
      y: (clientY - rect.top)   * (CANVAS_HEIGHT / rect.height),
    };
  }, []);

  // ── Mouse events ─────────────────────────────────────────
  const handleMouseClick = useCallback((e) => {
    if (!engineRef.current) return;
    const { x, y } = getCanvasPos(e.clientX, e.clientY);
    engineRef.current.handleClick(x, y);
    syncSelectedTower();
  }, [getCanvasPos, syncSelectedTower]);

  const handleMouseMove = useCallback((e) => {
    if (!engineRef.current) return;
    const { x, y } = getCanvasPos(e.clientX, e.clientY);
    engineRef.current.handleHover(x, y);
  }, [getCanvasPos]);

  const handleContextMenu = useCallback((e) => {
    e.preventDefault();
    onCancelPlacing();
  }, [onCancelPlacing]);

  // ── Touch events ─────────────────────────────────────────
  const handleTouchStart = useCallback((e) => {
    // Prevent page scroll while interacting with the canvas
    e.preventDefault();
    if (!engineRef.current) return;
    const touch = e.touches[0];
    const { x, y } = getCanvasPos(touch.clientX, touch.clientY);
    engineRef.current.handleHover(x, y);
  }, [getCanvasPos]);

  const handleTouchEnd = useCallback((e) => {
    e.preventDefault();
    if (!engineRef.current) return;
    const touch = e.changedTouches[0];
    const { x, y } = getCanvasPos(touch.clientX, touch.clientY);
    engineRef.current.handleClick(x, y);
    syncSelectedTower();
  }, [getCanvasPos, syncSelectedTower]);

  const handleTouchMove = useCallback((e) => {
    e.preventDefault();
    if (!engineRef.current) return;
    const touch = e.touches[0];
    const { x, y } = getCanvasPos(touch.clientX, touch.clientY);
    engineRef.current.handleHover(x, y);
  }, [getCanvasPos]);

  // Register touch listeners with { passive: false } so we can
  // call preventDefault() to block page scroll during gameplay
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const opts = { passive: false };
    canvas.addEventListener('touchstart', handleTouchStart, opts);
    canvas.addEventListener('touchend',   handleTouchEnd,   opts);
    canvas.addEventListener('touchmove',  handleTouchMove,  opts);
    return () => {
      canvas.removeEventListener('touchstart', handleTouchStart, opts);
      canvas.removeEventListener('touchend',   handleTouchEnd,   opts);
      canvas.removeEventListener('touchmove',  handleTouchMove,  opts);
    };
  }, [handleTouchStart, handleTouchEnd, handleTouchMove]);

  const safeWaveInfo = waveInfo ?? {
    current: wave, total: 10, state: 'IN_PROGRESS', countdown: 0, label: '',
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
          onClick={handleMouseClick}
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
