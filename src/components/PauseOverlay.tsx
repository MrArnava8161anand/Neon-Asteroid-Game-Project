import React from 'react';
import { Play, RotateCcw, HelpCircle, Home } from 'lucide-react';

interface PauseOverlayProps {
  onResume: () => void;
  onRestart: () => void;
  onReturnToMenu: () => void;
  onOpenHelp: () => void;
}

export const PauseOverlay: React.FC<PauseOverlayProps> = ({
  onResume,
  onRestart,
  onReturnToMenu,
  onOpenHelp,
}) => {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm luxury-panel border border-cyan-500/70 rounded-2xl p-6 text-center text-white">
        <h2 className="font-display text-2xl text-cyan-300 neon-glow-cyan mb-1.5">
          PAUSED
        </h2>
        <p className="font-tech text-xs text-slate-400 mb-6 tracking-wider">
          EAGLE PROPULSION AND WEAPONS STANDBY
        </p>

        <div className="space-y-3 font-orbitron font-bold text-xs">
          <button
            onClick={onResume}
            className="w-full py-3 px-4 bg-cyan-400 hover:bg-cyan-300 text-slate-950 rounded-xl flex items-center justify-center gap-2 transition-transform active:scale-95 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>RESUME [P]</span>
          </button>

          <button
            onClick={onRestart}
            className="w-full py-3 px-4 bg-black/60 hover:bg-cyan-950/40 text-cyan-300 border border-cyan-500/40 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>RESTART MISSION</span>
          </button>

          <button
            onClick={onOpenHelp}
            className="w-full py-3 px-4 bg-black/60 hover:bg-slate-900 text-slate-300 border border-slate-700 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <HelpCircle className="w-4 h-4" />
            <span>CONTROLS</span>
          </button>

          <button
            onClick={onReturnToMenu}
            className="w-full py-3 px-4 bg-black/60 hover:bg-slate-900 text-slate-400 border border-slate-800 rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>MAIN HANGAR</span>
          </button>
        </div>
      </div>
    </div>
  );
};
