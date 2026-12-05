import React, { useState, useEffect, useRef } from 'react';
import { RotateCcw, Trophy, Award, Target, Clock, Zap, Home } from 'lucide-react';
import { GameStats } from '../game/types';
import { isHighScore, saveScore } from '../game/leaderboard';

interface GameOverModalProps {
  playerName: string;
  score: number;
  wave: number;
  stats: GameStats;
  isSubModalOpen: boolean;
  onRestart: () => void;
  onReturnToMenu: () => void;
  onOpenLeaderboard: () => void;
  onScoreRecorded?: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  playerName,
  score,
  wave,
  stats,
  isSubModalOpen,
  onRestart,
  onReturnToMenu,
  onOpenLeaderboard,
  onScoreRecorded,
}) => {
  const cleanDefaultName = (playerName || 'EAGLE-1').toUpperCase().slice(0, 12);
  const [initials, setInitials] = useState(cleanDefaultName);
  const [hasSaved, setHasSaved] = useState(false);
  const [earnedRank, setEarnedRank] = useState<number | null>(null);
  const autoSavedRef = useRef(false);

  const accuracy =
    stats.shotsFired > 0 ? Math.round((stats.shotsHit / stats.shotsFired) * 100) : 0;

  const qualifiesHighScore = isHighScore(score);

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const s = Math.floor(secs % 60);
    return `${mins}m ${s.toString().padStart(2, '0')}s`;
  };

  // Automatically record qualifying score under the pilot's chosen callsign
  useEffect(() => {
    if (qualifiesHighScore && !autoSavedRef.current && cleanDefaultName) {
      autoSavedRef.current = true;
      const result = saveScore({
        name: cleanDefaultName,
        score,
        wave,
        date: new Date().toISOString().split('T')[0],
        accuracy,
      });
      setHasSaved(true);
      setEarnedRank(result.rank);
      onScoreRecorded?.();
    }
  }, [qualifiesHighScore, cleanDefaultName, score, wave, accuracy, onScoreRecorded]);

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (hasSaved) return;
    const cleanName = (initials || 'EAGLE-1').toUpperCase().slice(0, 12);
    const result = saveScore({
      name: cleanName,
      score,
      wave,
      date: new Date().toISOString().split('T')[0],
      accuracy,
    });
    setHasSaved(true);
    setEarnedRank(result.rank);
    onScoreRecorded?.();
  };

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (isSubModalOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        onRestart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onRestart, isSubModalOpen]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-lg luxury-panel border border-pink-500/70 rounded-2xl p-6 md:p-8 text-white relative overflow-hidden">
        {/* Header */}
        <div className="text-center mb-5">
          <span className="text-xs font-tech tracking-[0.25em] text-pink-400 uppercase block mb-1">
            PILOT {cleanDefaultName} · HULL BREACH
          </span>
          <h1 className="font-display text-3xl md:text-4xl text-white neon-glow-pink tracking-wider">
            MISSION ENDED
          </h1>
        </div>

        {/* Score Display */}
        <div className="text-center mb-5 py-3.5 bg-black/55 border border-cyan-500/40 rounded-xl">
          <span className="text-xs font-tech text-cyan-400 uppercase tracking-widest block mb-0.5">
            FINAL SCORE
          </span>
          <span className="font-orbitron font-extrabold text-3xl md:text-4xl text-cyan-300 neon-glow-cyan tabular-nums">
            {score.toLocaleString()}
          </span>
        </div>

        {/* High Score Record Confirmation or Manual Form */}
        {qualifiesHighScore && !hasSaved && (
          <form
            onSubmit={handleSaveScore}
            className="mb-5 p-4 bg-amber-950/30 border border-amber-500/50 rounded-xl text-center"
          >
            <div className="flex items-center justify-center gap-2 mb-2">
              <Award className="w-5 h-5 text-amber-400" />
              <span className="font-orbitron font-bold text-xs text-amber-300 neon-glow-amber">
                NEW TOP SCORE RECORD!
              </span>
            </div>
            <div className="flex items-center justify-center gap-2">
              <input
                type="text"
                maxLength={12}
                value={initials}
                onChange={(e) => setInitials(e.target.value.toUpperCase())}
                placeholder="EAGLE-1"
                className="w-40 text-center font-orbitron font-bold text-sm bg-black border border-amber-400 rounded-lg p-2 text-amber-300 uppercase tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-300"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-amber-400 hover:bg-amber-300 text-black font-orbitron font-bold text-xs rounded-lg transition-transform active:scale-95 cursor-pointer"
              >
                SAVE
              </button>
            </div>
          </form>
        )}

        {hasSaved && earnedRank && earnedRank > 0 && (
          <div className="mb-5 p-3 bg-amber-950/30 border border-amber-400/50 rounded-xl text-center font-tech text-sm text-amber-200 flex items-center justify-center gap-2">
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Hall of Fame Rank <span className="font-orbitron font-bold text-white">#{earnedRank}</span> logged for{' '}
              <span className="font-orbitron font-bold text-cyan-300">{cleanDefaultName}</span>
            </span>
          </div>
        )}

        {/* Mission Telemetry */}
        <div className="grid grid-cols-2 gap-3 mb-6 font-tech text-xs">
          <div className="flex items-center gap-3 p-3 bg-black/45 border border-slate-800 rounded-xl">
            <Zap className="w-4 h-4 text-cyan-400 shrink-0" />
            <div>
              <span className="text-slate-400 block text-[10px] tracking-wider">SECTOR REACHED</span>
              <span className="font-orbitron font-bold text-sm text-cyan-300 tabular-nums">
                SECTOR {wave}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-black/45 border border-slate-800 rounded-xl">
            <Target className="w-4 h-4 text-pink-400 shrink-0" />
            <div>
              <span className="text-slate-400 block text-[10px] tracking-wider">ACCURACY</span>
              <span className="font-orbitron font-bold text-sm text-pink-300 tabular-nums">
                {accuracy}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-black/45 border border-slate-800 rounded-xl">
            <Award className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <span className="text-slate-400 block text-[10px] tracking-wider">ROCKS SHATTERED</span>
              <span className="font-orbitron font-bold text-sm text-amber-300 tabular-nums">
                {stats.asteroidsDestroyed}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3 p-3 bg-black/45 border border-slate-800 rounded-xl">
            <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <span className="text-slate-400 block text-[10px] tracking-wider">TIME SURVIVED</span>
              <span className="font-orbitron font-bold text-sm text-emerald-300 tabular-nums">
                {formatTime(stats.timeSurvived)}
              </span>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={onRestart}
            className="flex-1 py-3.5 px-5 bg-gradient-to-r from-cyan-400 to-sky-400 hover:from-cyan-300 hover:to-sky-300 text-slate-950 font-orbitron font-extrabold text-xs md:text-sm rounded-xl flex items-center justify-center gap-2 transition-all transform hover:-translate-y-0.5 active:translate-y-0 shadow-[0_0_24px_rgba(0,240,255,0.5)] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            <span>PLAY AGAIN [SPACE]</span>
          </button>

          <button
            type="button"
            onClick={onOpenLeaderboard}
            className="py-3.5 px-4 bg-black/60 hover:bg-amber-950/40 text-amber-300 border border-amber-500/50 font-orbitron font-bold text-xs rounded-xl flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Trophy className="w-4 h-4" />
            <span>TOP SCORES</span>
          </button>

          <button
            type="button"
            onClick={onReturnToMenu}
            title="Change Pilot Callsign"
            className="py-3.5 px-3.5 bg-black/60 hover:bg-slate-900 text-slate-300 border border-slate-700 font-orbitron font-bold text-xs rounded-xl flex items-center justify-center transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
