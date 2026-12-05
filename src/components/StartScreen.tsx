import React from 'react';
import { Play, Trophy, HelpCircle, Music, User } from 'lucide-react';
import { MusicMode } from '../game/audio';

interface StartScreenProps {
  highScore: number;
  playerName: string;
  onPlayerNameChange: (name: string) => void;
  onStart: () => void;
  onOpenLeaderboard: () => void;
  onOpenHelp: () => void;
  musicMode: MusicMode;
  onCycleMusicMode: () => void;
}

export const StartScreen: React.FC<StartScreenProps> = ({
  highScore,
  playerName,
  onPlayerNameChange,
  onStart,
  onOpenLeaderboard,
  onOpenHelp,
  musicMode,
  onCycleMusicMode,
}) => {
  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onStart();
  };

  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/55 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-2xl luxury-panel border border-cyan-400/50 rounded-2xl p-6 md:p-10 text-white relative overflow-hidden flex flex-col items-center text-center">
        {/* Subtle ambient depth glows */}
        <div className="absolute -top-28 -left-28 w-56 h-56 bg-cyan-500/12 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-28 -right-28 w-56 h-56 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Clean unboxed typographic kicker */}
        <div className="flex items-center gap-2.5 mb-3 text-[11px] font-tech tracking-[0.22em] text-cyan-300/85 uppercase">
          <span>EAGLE INTERCEPTOR</span>
          <span aria-hidden="true" className="text-amber-400">·</span>
          <span>60 FPS VECTOR ENGINE</span>
          <span aria-hidden="true" className="text-amber-400">·</span>
          <span>WRAP-AROUND SPACE</span>
        </div>

        {/* Eagle Crest Emblem + Luxury Title */}
        <div className="flex items-center justify-center gap-4 mb-2">
          <svg
            viewBox="0 0 64 48"
            className="w-12 h-9 text-cyan-400 drop-shadow-[0_0_12px_rgba(0,240,255,0.65)] shrink-0"
            fill="none"
          >
            <polygon
              points="32,2 40,18 60,34 46,38 40,30 35,44 32,38 29,44 24,30 18,38 4,34 24,18"
              fill="rgba(14, 165, 233, 0.2)"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <polyline points="22,22 14,32" stroke="#fbbf24" strokeWidth="2" />
            <polyline points="42,22 50,32" stroke="#fbbf24" strokeWidth="2" />
            <polygon points="32,12 36,22 32,28 28,22" fill="#e0f2fe" />
          </svg>
          <h1 className="font-display text-3xl sm:text-5xl text-white tracking-wider drop-shadow-[0_0_24px_rgba(0,240,255,0.5)]">
            NEON <span className="text-cyan-400">ASTEROIDS</span>
          </h1>
        </div>

        <p className="font-tech text-sm text-slate-300 max-w-lg mb-6 leading-relaxed">
          Command the Eagle Interceptor across non-Euclidean deep space. Fracture mineral-veined asteroids, outmaneuver alien saucers, and claim the Sector Record.
        </p>

        {/* Sector Record Strip */}
        <div className="flex items-center justify-center gap-6 px-6 py-2.5 mb-6 bg-black/50 border border-amber-400/35 rounded-xl">
          <Trophy className="w-5 h-5 text-amber-400 neon-glow-amber shrink-0" />
          <div className="text-left font-tech">
            <span className="text-[11px] text-slate-400 uppercase block tracking-widest">
              Current Sector Record
            </span>
            <span className="font-orbitron font-bold text-lg text-amber-300 neon-glow-amber tabular-nums">
              {highScore.toLocaleString()} PTS
            </span>
          </div>
        </div>

        {/* Pilot Name Registration + Launch Form */}
        <form onSubmit={handleFormSubmit} className="w-full max-w-md space-y-3 mb-6">
          <div className="relative">
            <label
              htmlFor="pilot-name-input"
              className="block text-left text-[11px] font-orbitron tracking-widest text-cyan-300/90 uppercase mb-1.5 ml-1"
            >
              Pilot Callsign
            </label>
            <div className="relative flex items-center">
              <User className="w-4 h-4 text-cyan-400 absolute left-3.5 pointer-events-none" />
              <input
                id="pilot-name-input"
                type="text"
                maxLength={12}
                value={playerName}
                onChange={(e) => onPlayerNameChange(e.target.value.toUpperCase())}
                placeholder="ENTER CALLSIGN (E.G. EAGLE-1)"
                className="w-full pl-10 pr-4 py-3 bg-black/70 border border-cyan-500/50 rounded-xl font-orbitron font-semibold text-sm text-white tracking-widest uppercase placeholder:text-slate-500 placeholder:font-tech placeholder:tracking-normal focus:outline-none focus:border-cyan-300 focus:ring-2 focus:ring-cyan-400/30 transition-all"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-8 bg-gradient-to-r from-cyan-400 via-sky-400 to-cyan-300 hover:from-cyan-300 hover:to-sky-200 active:scale-[0.99] text-slate-950 font-orbitron font-extrabold text-sm sm:text-base tracking-wider rounded-xl flex items-center justify-center gap-3 transition-all shadow-[0_0_28px_rgba(0,240,255,0.45)] cursor-pointer whitespace-nowrap"
          >
            <Play className="w-5 h-5 fill-current" />
            <span>LAUNCH MISSION [SPACE]</span>
          </button>
        </form>

        {/* Secondary Actions */}
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs font-tech text-slate-200 mb-6">
          <button
            type="button"
            onClick={onCycleMusicMode}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-black/55 border border-cyan-500/35 hover:border-cyan-400/70 hover:bg-cyan-950/40 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Music className="w-4 h-4 text-pink-400" />
            <span>AUDIO:</span>
            <span className="font-orbitron font-semibold text-[11px] text-cyan-300">
              {musicMode === 'chiptune' ? 'CHIPTUNE SYNTH' : musicMode === 'arcade-heartbeat' ? 'HEARTBEAT' : 'MUTED'}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-black/55 border border-amber-500/35 hover:border-amber-400/70 hover:bg-amber-950/35 text-amber-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trophy className="w-4 h-4" />
            <span className="font-orbitron font-semibold text-[11px]">LEADERBOARD</span>
          </button>

          <button
            type="button"
            onClick={onOpenHelp}
            className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-black/55 border border-cyan-500/35 hover:border-cyan-400/70 hover:bg-cyan-950/40 text-cyan-300 transition-colors cursor-pointer whitespace-nowrap"
          >
            <HelpCircle className="w-4 h-4" />
            <span className="font-orbitron font-semibold text-[11px]">CONTROLS</span>
          </button>
        </div>

        {/* Flight Controls Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 w-full pt-4 border-t border-slate-800/80 text-xs font-tech text-slate-400">
          <div className="p-2 bg-black/40 rounded-lg border border-slate-800/80">
            <span className="text-cyan-300 font-orbitron font-semibold text-[10px] block mb-0.5">A / D · ← →</span>
            <span>360° Rotate</span>
          </div>
          <div className="p-2 bg-black/40 rounded-lg border border-slate-800/80">
            <span className="text-cyan-300 font-orbitron font-semibold text-[10px] block mb-0.5">W · ↑</span>
            <span>Afterburner</span>
          </div>
          <div className="p-2 bg-black/40 rounded-lg border border-slate-800/80">
            <span className="text-pink-400 font-orbitron font-semibold text-[10px] block mb-0.5">SPACE</span>
            <span>Plasma Fire</span>
          </div>
          <div className="p-2 bg-black/40 rounded-lg border border-slate-800/80">
            <span className="text-amber-300 font-orbitron font-semibold text-[10px] block mb-0.5">SHIFT · H</span>
            <span>Hyperdrive</span>
          </div>
        </div>
      </div>
    </div>
  );
};
