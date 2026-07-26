import type { Track } from '../content/types';

export interface LessonProgress {
  completed: boolean;
  bestSpeed: number;
  accuracy: number;
}

export interface HistoryEntry {
  date: string; // YYYY-MM-DD
  track: Track;
  lesson: string;
  speed: number;
  accuracy: number;
}

export interface Progress {
  english: Record<string, LessonProgress>;
  chinese: Record<string, LessonProgress>;
  history: HistoryEntry[];
  streak: number;
  lastPracticed: string; // YYYY-MM-DD or ''
}

export function emptyProgress(): Progress {
  return { english: {}, chinese: {}, history: [], streak: 0, lastPracticed: '' };
}

function dayDiff(from: string, to: string): number {
  const a = new Date(from + 'T00:00:00Z').getTime();
  const b = new Date(to + 'T00:00:00Z').getTime();
  return Math.round((b - a) / 86400000);
}

export function nextStreak(prevLast: string, prevStreak: number, today: string): number {
  if (!prevLast) return 1;
  const diff = dayDiff(prevLast, today);
  if (diff === 0) return prevStreak === 0 ? 1 : prevStreak;
  if (diff === 1) return prevStreak + 1;
  return 1;
}

export function recordResult(prev: Progress, entry: HistoryEntry, today: string): Progress {
  const track = entry.track;
  const existing = prev[track][entry.lesson];
  const bestSpeed = existing ? Math.max(existing.bestSpeed, entry.speed) : entry.speed;
  const updatedLesson: LessonProgress = {
    completed: true,
    bestSpeed,
    accuracy: entry.accuracy,
  };
  return {
    ...prev,
    [track]: { ...prev[track], [entry.lesson]: updatedLesson },
    history: [...prev.history, entry],
    streak: nextStreak(prev.lastPracticed, prev.streak, today),
    lastPracticed: today,
  };
}

export function mergeProgress(a: Progress, b: Progress): Progress {
  return a.lastPracticed >= b.lastPracticed ? a : b;
}
