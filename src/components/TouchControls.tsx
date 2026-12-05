import React from 'react';
import { RotateCcw, RotateCw, ArrowUp, ArrowDown, Target, Zap } from 'lucide-react';
import { KeyState } from '../game/types';

interface TouchControlsProps {
  onKeyChange: (key: keyof KeyState, pressed: boolean) => void;
  hyperdriveReady: boolean;
}

export const TouchControls: React.FC<TouchControlsProps> = ({
  onKeyChange,
  hyperdriveReady,
}) => {
  const handleButton = (key: keyof KeyState) => ({
    onTouchStart: (e: React.TouchEvent) => {
      e.preventDefault();
      onKeyChange(key, true);
    },
    onTouchEnd: (e: React.TouchEvent) => {
      e.preventDefault();
      onKeyChange(key, false);
    },
    onMouseDown: (e: React.MouseEvent) => {
      e.preventDefault();
      onKeyChange(key, true);
    },
    onMouseUp: (e: React.MouseEvent) => {
      e.preventDefault();
      onKeyChange(key, false);
    },
    onMouseLeave: () => {
      onKeyChange(key, false);
    },
  });

  return (
    <div className="absolute inset-x-0 bottom-4 z-40 pointer-events-none px-4 flex justify-between items-end select-none">
      {/* Left Pad: Steer & Reverse */}
      <div className="pointer-events-auto flex items-center gap-2 bg-black/50 p-2 rounded-2xl border border-cyan-500/30 backdrop-blur-sm">
        <button
          {...handleButton('rotateLeft')}
          aria-label="Rotate Left"
          className="w-14 h-14 rounded-xl bg-cyan-950/80 active:bg-cyan-500/50 border border-cyan-400 flex items-center justify-center text-cyan-300 active:text-white transition-transform active:scale-95 touch-none"
        >
          <RotateCcw className="w-6 h-6" />
        </button>

        <button
          {...handleButton('reverse')}
          aria-label="Reverse Airbrakes"
          className="w-12 h-12 rounded-xl bg-black/70 active:bg-cyan-900 border border-cyan-500/40 flex items-center justify-center text-cyan-400 active:text-white transition-transform active:scale-95 touch-none"
        >
          <ArrowDown className="w-5 h-5" />
        </button>

        <button
          {...handleButton('rotateRight')}
          aria-label="Rotate Right"
          className="w-14 h-14 rounded-xl bg-cyan-950/80 active:bg-cyan-500/50 border border-cyan-400 flex items-center justify-center text-cyan-300 active:text-white transition-transform active:scale-95 touch-none"
        >
          <RotateCw className="w-6 h-6" />
        </button>
      </div>

      {/* Right Pad: Thrust, Fire & Warp */}
      <div className="pointer-events-auto flex items-center gap-2 bg-black/50 p-2 rounded-2xl border border-cyan-500/30 backdrop-blur-sm">
        {/* Warp */}
        <button
          {...handleButton('hyperspace')}
          aria-label="Hyperdrive Warp"
          className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-transform active:scale-95 touch-none ${
            hyperdriveReady
              ? 'bg-amber-950/80 active:bg-amber-500 border-amber-400 text-amber-300 neon-glow-amber'
              : 'bg-black/60 border-gray-700 text-gray-600'
          }`}
        >
          <Zap className="w-5 h-5" />
        </button>

        {/* Thrust */}
        <button
          {...handleButton('thrust')}
          aria-label="Thrust Boost"
          className="w-14 h-14 rounded-xl bg-cyan-900/80 active:bg-cyan-400 border border-cyan-400 flex items-center justify-center text-cyan-300 active:text-black transition-transform active:scale-95 touch-none"
        >
          <ArrowUp className="w-7 h-7" />
        </button>

        {/* Fire */}
        <button
          {...handleButton('fire')}
          aria-label="Fire Cannon"
          className="w-16 h-16 rounded-xl bg-pink-600 active:bg-pink-400 border border-pink-300 flex items-center justify-center text-white transition-transform active:scale-95 shadow-[0_0_20px_rgba(255,0,127,0.6)] touch-none"
        >
          <Target className="w-8 h-8" />
        </button>
      </div>
    </div>
  );
};
