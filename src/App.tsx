import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AsteroidsEngine } from './game/AsteroidsEngine';
import { ArcadeHUD } from './components/ArcadeHUD';
import { StartScreen } from './components/StartScreen';
import { GameOverModal } from './components/GameOverModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { HelpModal } from './components/HelpModal';
import { TouchControls } from './components/TouchControls';
import { PauseOverlay } from './components/PauseOverlay';
import { soundEngine, MusicMode } from './game/audio';
import { getTopScore } from './game/leaderboard';
import { GameStats, KeyState } from './game/types';

const PILOT_STORAGE_KEY = 'neon_asteroids_pilot_name_v1';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<AsteroidsEngine | null>(null);

  // Pilot Callsign captured before playing
  const [playerName, setPlayerName] = useState<string>(() => {
    try {
      return localStorage.getItem(PILOT_STORAGE_KEY) || 'EAGLE-1';
    } catch {
      return 'EAGLE-1';
    }
  });

  const handlePlayerNameChange = useCallback((name: string) => {
    setPlayerName(name);
    try {
      localStorage.setItem(PILOT_STORAGE_KEY, name);
    } catch {
      // ignore storage restriction
    }
  }, []);

  // Game UI state
  const [gameState, setGameState] = useState<'MENU' | 'PLAYING' | 'GAMEOVER'>('MENU');
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(getTopScore());
  const [wave, setWave] = useState(1);
  const [lives, setLives] = useState(3);
  const [multiplier, setMultiplier] = useState(1);
  const [hyperdriveReady, setHyperdriveReady] = useState(true);
  const [isPaused, setIsPaused] = useState(false);

  // Modals & Overlays
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const [endStats, setEndStats] = useState<GameStats>({
    shotsFired: 0,
    shotsHit: 0,
    asteroidsDestroyed: 0,
    ufosDestroyed: 0,
    timeSurvived: 0,
  });

  // Retro visual options
  const [crtEnabled, setCrtEnabled] = useState(true);

  // Audio settings
  const [musicMode, setMusicMode] = useState<MusicMode>('chiptune');
  const [isMuted, setIsMuted] = useState(false);

  // Touch device detection
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    const hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    setIsTouchDevice(hasTouch);
    engineRef.current?.setShowRadar(!hasTouch);
  }, []);

  // Initialize engine
  useEffect(() => {
    if (!canvasRef.current || !containerRef.current) return;

    const engine = new AsteroidsEngine(canvasRef.current, {
      onScoreChange: (newScore, newMultiplier) => {
        setScore(newScore);
        setMultiplier(newMultiplier);
        setHighScore((prev) => Math.max(prev, newScore));
      },
      onLivesChange: (newLives) => {
        setLives(newLives);
      },
      onWaveChange: (newWave) => {
        setWave(newWave);
      },
      onGameOver: (stats, finalScore, finalWave) => {
        setEndStats(stats);
        setScore(finalScore);
        setWave(finalWave);
        setHighScore((prev) => Math.max(prev, finalScore, getTopScore()));
        setGameState('GAMEOVER');
      },
      onHyperdriveReady: (ready) => {
        setHyperdriveReady(ready);
      },
    });

    engineRef.current = engine;

    const handleResize = () => {
      if (containerRef.current && engineRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        engineRef.current.resize(clientWidth, clientHeight);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      engine.destroy();
    };
  }, []);

  // Handle Game Start
  const handleStartGame = useCallback(() => {
    const clean = playerName.trim() || 'EAGLE-1';
    if (!playerName.trim()) {
      handlePlayerNameChange(clean);
    }
    soundEngine.init();
    soundEngine.resume();
    setGameState('PLAYING');
    setIsPaused(false);
    setShowLeaderboard(false);
    setShowHelp(false);
    engineRef.current?.start();
  }, [playerName, handlePlayerNameChange]);

  // Handle Restart
  const handleRestart = useCallback(() => {
    soundEngine.init();
    soundEngine.resume();
    setGameState('PLAYING');
    setIsPaused(false);
    setShowLeaderboard(false);
    setShowHelp(false);
    engineRef.current?.start();
  }, []);

  // Return to Main Hangar Menu
  const handleReturnToMenu = useCallback(() => {
    setIsPaused(false);
    setShowLeaderboard(false);
    setShowHelp(false);
    setGameState('MENU');
    engineRef.current?.startAttractMode();
  }, []);

  // Pause / Resume
  const handleTogglePause = useCallback(() => {
    if (gameState !== 'PLAYING') return;
    const nextPaused = !isPaused;
    setIsPaused(nextPaused);
    engineRef.current?.setPaused(nextPaused);
  }, [gameState, isPaused]);

  // Audio Toggles
  const handleToggleMute = useCallback(() => {
    const next = !isMuted;
    setIsMuted(next);
    soundEngine.setMuted(next);
  }, [isMuted]);

  const handleCycleMusicMode = useCallback(() => {
    const modes: MusicMode[] = ['chiptune', 'arcade-heartbeat', 'off'];
    const currentIdx = modes.indexOf(musicMode);
    const nextMode = modes[(currentIdx + 1) % modes.length];
    setMusicMode(nextMode);
    soundEngine.setMusicMode(nextMode);
  }, [musicMode]);

  // Virtual touch key handler
  const handleVirtualKey = useCallback((key: keyof KeyState, pressed: boolean) => {
    engineRef.current?.setVirtualKey(key, pressed);
  }, []);

  // Global key listener for menu start, pause, and mute
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

      if (e.code === 'Space' && gameState === 'MENU' && !showLeaderboard && !showHelp) {
        e.preventDefault();
        handleStartGame();
      } else if ((e.code === 'KeyP' || e.code === 'Escape') && gameState === 'PLAYING' && !showLeaderboard && !showHelp) {
        e.preventDefault();
        handleTogglePause();
      } else if (e.code === 'KeyM') {
        handleToggleMute();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, showLeaderboard, showHelp, handleStartGame, handleTogglePause, handleToggleMute]);

  return (
    <div
      ref={containerRef}
      className="relative w-screen h-screen overflow-hidden bg-[#03040b] select-none touch-none"
    >
      {/* HUD Header */}
      <ArcadeHUD
        playerName={playerName}
        score={score}
        highScore={highScore}
        wave={wave}
        lives={lives}
        multiplier={multiplier}
        multiplierTimer={0}
        hyperdriveReady={hyperdriveReady}
        isPaused={isPaused}
        onTogglePause={handleTogglePause}
        onOpenLeaderboard={() => setShowLeaderboard(true)}
        onOpenHelp={() => setShowHelp(true)}
        crtEnabled={crtEnabled}
        onToggleCrt={() => setCrtEnabled(!crtEnabled)}
        musicMode={musicMode}
        onCycleMusicMode={handleCycleMusicMode}
        isMuted={isMuted}
        onToggleMute={handleToggleMute}
      />

      {/* Main 60fps Native Canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block w-full h-full cursor-crosshair"
      />

      {/* Retro CRT Scanlines and Vignette overlay */}
      {crtEnabled && (
        <>
          <div className="absolute inset-0 crt-overlay pointer-events-none z-20" />
          <div className="absolute inset-0 crt-vignette pointer-events-none z-20" />
        </>
      )}

      {/* Touch / Mobile Controls */}
      {gameState === 'PLAYING' && isTouchDevice && !isPaused && (
        <TouchControls
          onKeyChange={handleVirtualKey}
          hyperdriveReady={hyperdriveReady}
        />
      )}

      {/* Start Menu Overlay */}
      {gameState === 'MENU' && (
        <StartScreen
          highScore={highScore}
          playerName={playerName}
          onPlayerNameChange={handlePlayerNameChange}
          onStart={handleStartGame}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenHelp={() => setShowHelp(true)}
          musicMode={musicMode}
          onCycleMusicMode={handleCycleMusicMode}
        />
      )}

      {/* Pause Screen Overlay */}
      {isPaused && gameState === 'PLAYING' && (
        <PauseOverlay
          onResume={handleTogglePause}
          onRestart={handleRestart}
          onReturnToMenu={handleReturnToMenu}
          onOpenHelp={() => setShowHelp(true)}
        />
      )}

      {/* Game Over Screen */}
      {gameState === 'GAMEOVER' && (
        <GameOverModal
          playerName={playerName}
          score={score}
          wave={wave}
          stats={endStats}
          isSubModalOpen={showLeaderboard || showHelp}
          onRestart={handleRestart}
          onReturnToMenu={handleReturnToMenu}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onScoreRecorded={() => setHighScore(getTopScore())}
        />
      )}

      {/* Leaderboard Modal */}
      {showLeaderboard && (
        <LeaderboardModal onClose={() => setShowLeaderboard(false)} />
      )}

      {/* Help / Instructions Modal */}
      {showHelp && (
        <HelpModal onClose={() => setShowHelp(false)} />
      )}
    </div>
  );
}
