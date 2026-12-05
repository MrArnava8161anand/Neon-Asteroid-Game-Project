import React from 'react';
import { X, Navigation, Crosshair, Zap, Shield, Sparkles, Orbit } from 'lucide-react';

interface HelpModalProps {
  onClose: () => void;
}

export const HelpModal: React.FC<HelpModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-xl bg-[#08081a] border-2 border-cyan-500/80 rounded-xl p-6 md:p-8 neon-box-cyan text-white shadow-[0_0_50px_rgba(0,240,255,0.25)] relative max-h-[90vh] flex flex-col">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-cyan-500/30 pb-4 mb-4">
          <div className="flex items-center gap-2">
            <Orbit className="w-6 h-6 text-cyan-400 neon-glow-cyan" />
            <h2 className="font-orbitron font-bold text-lg md:text-xl text-cyan-300 neon-glow-cyan">
              PILOT MANUAL & TACTICS
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded bg-black/60 hover:bg-red-950/60 text-gray-400 hover:text-white border border-gray-700 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 space-y-4 font-tech pr-1">
          {/* Controls table */}
          <div>
            <h3 className="font-orbitron font-bold text-xs text-pink-400 mb-2.5 flex items-center gap-2">
              <Navigation className="w-4 h-4" />
              FLIGHT & WEAPONS CONTROLS
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-2 bg-black/40 border border-gray-800 rounded flex justify-between items-center">
                <span className="text-gray-400">360° Rotate</span>
                <span className="font-orbitron font-bold text-[10px] text-cyan-300 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/30">
                  A / D or ← / →
                </span>
              </div>

              <div className="p-2 bg-black/40 border border-gray-800 rounded flex justify-between items-center">
                <span className="text-gray-400">Momentum Thrust</span>
                <span className="font-orbitron font-bold text-[10px] text-cyan-300 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/30">
                  W or ↑
                </span>
              </div>

              <div className="p-2 bg-black/40 border border-gray-800 rounded flex justify-between items-center">
                <span className="text-gray-400">Reverse Airbrakes</span>
                <span className="font-orbitron font-bold text-[10px] text-cyan-300 bg-cyan-950/60 px-1.5 py-0.5 rounded border border-cyan-500/30">
                  S or ↓
                </span>
              </div>

              <div className="p-2 bg-black/40 border border-gray-800 rounded flex justify-between items-center">
                <span className="text-gray-400">Fire Cannon</span>
                <span className="font-orbitron font-bold text-[10px] text-pink-300 bg-pink-950/60 px-1.5 py-0.5 rounded border border-pink-500/30">
                  SPACEBAR
                </span>
              </div>

              <div className="p-2 bg-black/40 border border-gray-800 rounded flex justify-between items-center">
                <span className="text-gray-400">Hyperdrive Warp</span>
                <span className="font-orbitron font-bold text-[10px] text-amber-300 bg-amber-950/60 px-1.5 py-0.5 rounded border border-amber-500/30">
                  SHIFT / H
                </span>
              </div>

              <div className="p-2 bg-black/40 border border-gray-800 rounded flex justify-between items-center">
                <span className="text-gray-400">Pause / Menu</span>
                <span className="font-orbitron font-bold text-[10px] text-white bg-gray-900 px-1.5 py-0.5 rounded border border-gray-700">
                  P
                </span>
              </div>
            </div>
          </div>

          {/* Continuous Wrap & Physics */}
          <div className="p-3 bg-cyan-950/20 border border-cyan-500/30 rounded-lg">
            <h3 className="font-orbitron font-bold text-xs text-cyan-400 mb-1 flex items-center gap-1.5">
              <Crosshair className="w-4 h-4" />
              CONTINUOUS WRAP-AROUND PHYSICS
            </h3>
            <p className="text-xs text-gray-300 leading-relaxed">
              Space boundaries are non-Euclidean! Exiting the right edge instantly transports your ship, laser bolts, and asteroids to the left edge, and vice-versa for top/bottom. Anticipate asteroid drift across boundaries!
            </p>
          </div>

          {/* Power-Ups */}
          <div>
            <h3 className="font-orbitron font-bold text-xs text-yellow-400 mb-2.5 flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              FIELD POWER-UP DROPS
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              <div className="p-2 bg-black/40 border border-cyan-500/40 rounded flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <div className="font-orbitron font-bold text-[10px] text-cyan-300">SHIELD [S]</div>
                  <div className="text-[10px] text-gray-400">Absorbs 1 impact</div>
                </div>
              </div>

              <div className="p-2 bg-black/40 border border-pink-500/40 rounded flex items-center gap-2">
                <Crosshair className="w-4 h-4 text-pink-400 shrink-0" />
                <div>
                  <div className="font-orbitron font-bold text-[10px] text-pink-300">TRIPLE [3]</div>
                  <div className="text-[10px] text-gray-400">3-Way spread cannon</div>
                </div>
              </div>

              <div className="p-2 bg-black/40 border border-amber-500/40 rounded flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-orbitron font-bold text-[10px] text-amber-300">RAPID [R]</div>
                  <div className="text-[10px] text-gray-400">High cadence lasers</div>
                </div>
              </div>

              <div className="p-2 bg-black/40 border border-white/40 rounded flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-white shrink-0" />
                <div>
                  <div className="font-orbitron font-bold text-[10px] text-white">EMP NUKE</div>
                  <div className="text-[10px] text-gray-400">Clears small debris</div>
                </div>
              </div>

              <div className="p-2 bg-black/40 border border-green-500/40 rounded flex items-center gap-2">
                <Orbit className="w-4 h-4 text-green-400 shrink-0" />
                <div>
                  <div className="font-orbitron font-bold text-[10px] text-green-300">RESERVE [1UP]</div>
                  <div className="text-[10px] text-gray-400">+1 extra life</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="pt-4 mt-4 border-t border-gray-800 flex justify-end">
          <button
            onClick={onClose}
            className="py-1.5 px-5 bg-cyan-500 hover:bg-cyan-400 text-black font-orbitron font-bold text-xs rounded transition-colors"
          >
            GOT IT, COMMENCE!
          </button>
        </div>
      </div>
    </div>
  );
};
