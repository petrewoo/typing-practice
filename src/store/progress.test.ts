import { describe, it, expect } from 'vitest';
import {
  emptyProgress,
  nextStreak,
  recordResult,
  mergeProgress,
  type HistoryEntry,
} from './progress';

const entry: HistoryEntry = {
  date: '2026-07-26',
  track: 'english',
  lesson: 'en-homerow-1',
  speed: 20,
  accuracy: 0.9,
};

describe('nextStreak', () => {
  it('starts at 1 with no prior practice', () => {
    expect(nextStreak('', 0, '2026-07-26')).toBe(1);
  });
  it('increments on a consecutive day', () => {
    expect(nextStreak('2026-07-25', 3, '2026-07-26')).toBe(4);
  });
  it('is unchanged for the same day', () => {
    expect(nextStreak('2026-07-26', 3, '2026-07-26')).toBe(3);
  });
  it('resets after a gap', () => {
    expect(nextStreak('2026-07-20', 3, '2026-07-26')).toBe(1);
  });
});

describe('recordResult', () => {
  it('records completion, history, streak, and lastPracticed', () => {
    const p = recordResult(emptyProgress(), entry, '2026-07-26');
    expect(p.english['en-homerow-1'].completed).toBe(true);
    expect(p.english['en-homerow-1'].bestSpeed).toBe(20);
    expect(p.history).toHaveLength(1);
    expect(p.streak).toBe(1);
    expect(p.lastPracticed).toBe('2026-07-26');
  });

  it('keeps the best speed across attempts', () => {
    const first = recordResult(emptyProgress(), { ...entry, speed: 30 }, '2026-07-26');
    const second = recordResult(first, { ...entry, speed: 25 }, '2026-07-27');
    expect(second.english['en-homerow-1'].bestSpeed).toBe(30);
  });
});

describe('mergeProgress', () => {
  it('keeps the record with the later lastPracticed', () => {
    const older = { ...emptyProgress(), lastPracticed: '2026-07-25' };
    const newer = { ...emptyProgress(), lastPracticed: '2026-07-26' };
    expect(mergeProgress(older, newer)).toBe(newer);
    expect(mergeProgress(newer, older)).toBe(newer);
  });
});
