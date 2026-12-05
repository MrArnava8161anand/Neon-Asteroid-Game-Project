import React, { useEffect, useState } from 'react';
import { Trophy, X, Medal, ShieldAlert } from 'lucide-react';
import { HighScoreEntry } from '../game/types';
import { getLeaderboard } from '../game/leaderboard';

interface LeaderboardModalProps {
  onClose: () => void;
}

export const LeaderboardModal: React.FC<LeaderboardModalProps> = ({ onClose }) => {
  const [entries, setEntries] = useState<HighScoreEntry[]>([]);

  useEffect(() => {
    setEntries(getLeaderboard());
  }, []);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-xl luxury-panel border border-amber-500/70 rounded-2xl p-6 md:p-8 text-white relative max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-amber-500/30 pb-4 mb-4">
          <div className="flex items-center gap-3">
            <Trophy className="w-6 h-6 text-amber-400 neon-glow-amber" />
            <div>
              <h2 className="font-display text-lg md:text-xl text-amber-300 neon-glow-amber">
                HALL OF FAME
              </h2>
              <span className="font-tech text-xs text-slate-400">
                ALL-TIME TOP PILOTS & SECTOR RECORDS
              </span>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-black/60 hover:bg-red-950/60 text-slate-400 hover:text-white border border-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scores Table */}
        <div className="overflow-y-auto flex-1 pr-1">
          {entries.length === 0 ? (
            <div className="text-center py-12 text-slate-500 font-tech">
              NO RECORDS LOGGED YET. BE THE FIRST!
            </div>
          ) : (
            <div className="space-y-2 font-tech">
              {entries.map((entry, index) => {
                const rank = index + 1;
                const rankColor =
                  rank === 1
                    ? 'text-yellow-400 border-yellow-500/60 bg-yellow-950/20'
                    : rank === 2
                    ? 'text-slate-300 border-slate-400/60 bg-slate-900/35'
                    : rank === 3
                    ? 'text-amber-500 border-amber-600/60 bg-amber-950/20'
                    : 'text-slate-400 border-slate-800 bg-black/45';

                return (
                  <div
                    key={entry.id || index}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-transform hover:scale-[1.01] ${rankColor}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 text-center font-orbitron font-bold text-sm tabular-nums">
                        {rank === 1 ? (
                          <Medal className="w-5 h-5 text-yellow-400 mx-auto" />
                        ) : (
                          `#${rank}`
                        )}
                      </div>
                      <div className="font-orbitron font-bold text-sm tracking-wider text-cyan-300 neon-glow-cyan">
                        {entry.name}
                      </div>
                    </div>

                    <div className="flex items-center gap-4 sm:gap-6 text-xs text-right tabular-nums">
                      <div className="hidden sm:block text-slate-400">
                        <span className="text-[10px] text-slate-500 block">SECTOR</span>
                        <span className="font-orbitron font-semibold text-white">{entry.wave}</span>
                      </div>
                      <div className="hidden sm:block text-slate-400">
                        <span className="text-[10px] text-slate-500 block">ACCURACY</span>
                        <span className="font-orbitron font-semibold text-pink-400">{entry.accuracy || 0}%</span>
                      </div>
                      <div className="text-right min-w-[96px]">
                        <span className="text-[10px] text-slate-500 block">SCORE</span>
                        <span className="font-orbitron font-bold text-sm md:text-base text-amber-300">
                          {entry.score.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="pt-4 mt-4 border-t border-slate-800 flex items-center justify-between text-xs font-tech text-slate-400">
          <div className="flex items-center gap-1.5 text-cyan-400">
            <ShieldAlert className="w-4 h-4" />
            <span>Scores saved locally in browser</span>
          </div>
          <button
            onClick={onClose}
            className="py-2 px-5 bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-orbitron font-bold text-xs rounded-lg transition-colors cursor-pointer"
          >
            CLOSE
          </button>
        </div>
      </div>
    </div>
  );
};
