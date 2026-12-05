import { HighScoreEntry } from './types';

const STORAGE_KEY = 'neon_asteroids_leaderboard_v1';

const DEFAULT_SCORES: HighScoreEntry[] = [
  { id: '1', name: 'CYB', score: 24500, wave: 8, date: '2026-08-14', accuracy: 84 },
  { id: '2', name: 'NEO', score: 18200, wave: 6, date: '2026-08-20', accuracy: 78 },
  { id: '3', name: 'FOX', score: 14600, wave: 5, date: '2026-09-01', accuracy: 71 },
  { id: '4', name: 'ZAP', score: 11200, wave: 4, date: '2026-09-10', accuracy: 68 },
  { id: '5', name: 'VAL', score: 8500, wave: 3, date: '2026-09-15', accuracy: 64 },
  { id: '6', name: 'RAD', score: 6200, wave: 2, date: '2026-09-18', accuracy: 59 },
  { id: '7', name: 'NOX', score: 4500, wave: 2, date: '2026-09-21', accuracy: 55 },
  { id: '8', name: 'ASH', score: 3200, wave: 1, date: '2026-09-22', accuracy: 52 },
];

export function getLeaderboard(): HighScoreEntry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_SCORES));
      return DEFAULT_SCORES;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.sort((a, b) => b.score - a.score);
    }
    return DEFAULT_SCORES;
  } catch {
    return DEFAULT_SCORES;
  }
}

export function saveScore(entry: Omit<HighScoreEntry, 'id'>): { rank: number; isTop10: boolean } {
  const current = getLeaderboard();
  const newEntry: HighScoreEntry = {
    ...entry,
    id: Date.now().toString(36) + Math.random().toString(36).substring(2, 6),
  };

  const updated = [...current, newEntry].sort((a, b) => b.score - a.score).slice(0, 10);

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // localStorage may be restricted in sandboxes
  }

  const rank = updated.findIndex((e) => e.id === newEntry.id);
  return {
    rank: rank !== -1 ? rank + 1 : -1,
    isTop10: rank !== -1,
  };
}

export function isHighScore(score: number): boolean {
  if (score <= 0) return false;
  const current = getLeaderboard();
  if (current.length < 10) return true;
  return score > current[current.length - 1].score;
}

export function getTopScore(): number {
  const board = getLeaderboard();
  return board.length > 0 ? board[0].score : 24500;
}
