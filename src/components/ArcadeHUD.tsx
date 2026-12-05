import React from 'react';
import { Volume2, VolumeX, Music, Tv, Trophy, HelpCircle, Pause, Play, Zap } from 'lucide-react';
import { MusicMode } from '../game/audio';

interface ArcadeHUDProps {
  playerName: string;
  score: number;
  highScore: number;
  wave: number;
  lives: number;
  multiplier: number;
  multiplierTimer: number;
  hyperdriveReady: boolean;
  isPaused: boolean;
  onTogglePause: () => void;
  onOpenLeaderboard: () => void;
  onOpenHelp: () => void;
  crtEnabled: boolean;
  onToggleCrt: () => void;
  musicMode: MusicMode;
  onCycleMusicMode: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
}

export const ArcadeHUD: React.FC<ArcadeHUDProps> = ({
  playerName,
  score,
  highScore,
  wave,
  lives,
  multiplier,
  hyperdriveReady,
  isPaused,
  onTogglePause,
  onOpenLeaderboard,
  onOpenHelp,
  crtEnabled,
  onToggleCrt,
  musicMode,
  onCycleMusicMode,
  isMuted,
  onToggleMute,
}) => {
  const formattedScore = score.toString().padStart(6, '0');
  const formattedHighScore = highScore.toString().padStart(6, '0');

  return (
    <header className="absolute top-0 left-0 right-0 z-30 pointer-events-none px-4 py-3 md:px-6 md:py-4 select-none">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Pilot, Score & Eagle Reserves */}
        <div className="flex items-center gap-5 w-full md:w-auto justify-between md:justify-start">
          <div className="flex flex-col">
            <span className="text-[10px] tracking-[0.2em] text-cyan-400/90 font-tech uppercase">
              PILOT · {playerName || 'EAGLE-1'}
            </span>
            <span className="font-orbitron font-extrabold text-xl md:text-2xl text-cyan-300 neon-glow-cyan tracking-wider tabular-nums">
              {formattedScore}
            </span>
          </div>

          {multiplier > 1 && (
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/65 border border-pink-500/60 neon-box-pink">
              <Zap className="w-3.5 h-3.5 text-pink-400" />
              <span className="font-orbitron font-bold text-xs text-pink-300 neon-glow-pink tabular-nums">
                x{multiplier} COMBO
              </span>
            </div>
          )}

          {/* Eagle Reserve Lives */}
          <div className="flex items-center gap-2 pl-3 border-l border-cyan-500/25">
            <span className="text-[10px] font-tech text-slate-400 uppercase mr-1 hidden sm:inline tracking-widest">
              EAGLES
            </span>
            <div className="flex items-center gap-1.5">
              {Array.from({ length: Math.min(5, Math.max(0, lives)) }).map((_, i) => (
                <svg
                  key={i}
                  viewBox="0 0 24 22"
                  className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_6px_rgba(0,240,255,0.75)]"
                  fill="none"
                >
                  <polygon
                    points="12,1 15,8 23,15 17,17 15,13 13,20 12,17 11,20 9,13 7,17 1,15 9,8"
                    fill="rgba(0, 240, 255, 0.22)"
                    stroke="currentColor"
                    strokeWidth="1.6"
                    strokeLinejoin="round"
                  />
                </svg>
              ))}
              {lives > 5 && (
                <span className="font-orbitron font-bold text-xs text-cyan-300 ml-1">+{lives - 5}</span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Record, Sector & Hyperdrive */}
        <div className="flex items-center gap-5 text-center">
          <div className="flex flex-col items-center">
            <span className="text-[10px] tracking-[0.2em] text-amber-400/85 font-tech uppercase">
              RECORD
            </span>
            <span className="font-orbitron font-bold text-sm md:text-base text-amber-300 neon-glow-amber tabular-nums">
              {formattedHighScore}
            </span>
          </div>

          <div className="px-3.5 py-1 bg-cyan-950/45 border border-cyan-500/40 rounded-lg">
            <span className="text-[9px] text-cyan-300/80 font-tech block uppercase tracking-widest">SECTOR</span>
            <span className="font-orbitron font-extrabold text-sm text-white neon-glow-cyan tabular-nums">
              {wave.toString().padStart(2, '0')}
            </span>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-[11px] font-tech">
            <span className="text-slate-400 tracking-wider">WARP</span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-orbitron font-bold ${
                hyperdriveReady
                  ? 'text-cyan-300 bg-cyan-950/60 border border-cyan-400/70 neon-glow-cyan'
                  : 'text-slate-500 bg-black/40 border border-slate-700'
              }`}
            >
              {hyperdriveReady ? 'READY' : 'CHARGING'}
            </span>
          </div>
        </div>

        {/* Right: Quick Action Controls */}
        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={onTogglePause}
            title={isPaused ? 'Resume Game' : 'Pause Game (P)'}
            className="p-2 rounded-lg bg-black/55 hover:bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 transition-colors cursor-pointer"
          >
            {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
          </button>

          <button
            onClick={onToggleMute}
            title={isMuted ? 'Unmute Audio' : 'Mute Audio'}
            className="p-2 rounded-lg bg-black/55 hover:bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 transition-colors cursor-pointer"
          >
            {isMuted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            onClick={onCycleMusicMode}
            title={`Music: ${musicMode.toUpperCase()}`}
            className="px-2.5 py-2 flex items-center gap-1.5 rounded-lg bg-black/55 hover:bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 transition-colors text-xs font-tech cursor-pointer whitespace-nowrap"
          >
            <Music className="w-3.5 h-3.5 text-pink-400" />
            <span className="hidden sm:inline uppercase font-orbitron font-semibold text-[10px]">
              {musicMode === 'chiptune' ? 'CHIPTUNE' : musicMode === 'arcade-heartbeat' ? 'HEARTBEAT' : 'OFF'}
            </span>
          </button>

          <button
            onClick={onToggleCrt}
            title="Toggle CRT Scanline Effect"
            className={`p-2 rounded-lg border transition-colors cursor-pointer ${
              crtEnabled
                ? 'bg-cyan-950/80 text-cyan-300 border-cyan-400/70'
                : 'bg-black/55 text-slate-500 border-slate-700'
            }`}
          >
            <Tv className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenLeaderboard}
            title="High Scores Leaderboard"
            className="p-2 rounded-lg bg-black/55 hover:bg-amber-950/80 text-amber-300 border border-amber-500/40 transition-colors cursor-pointer"
          >
            <Trophy className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenHelp}
            title="Instructions & Controls"
            className="p-2 rounded-lg bg-black/55 hover:bg-cyan-950/80 text-cyan-300 border border-cyan-500/40 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
