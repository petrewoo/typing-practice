import { describe, it, expect } from 'vitest';
import { computeStats, computeCpm } from './stats';

describe('computeStats', () => {
  it('computes WPM as (correctChars / 5) per minute', () => {
    const s = computeStats({ correctChars: 25, totalKeystrokes: 25, elapsedMs: 60000 });
    expect(s.wpm).toBe(5);
    expect(s.accuracy).toBe(1);
  });

  it('computes accuracy from correct vs total keystrokes', () => {
    const s = computeStats({ correctChars: 20, totalKeystrokes: 25, elapsedMs: 60000 });
    expect(s.accuracy).toBe(0.8);
  });

  it('returns zero wpm when no time has elapsed', () => {
    const s = computeStats({ correctChars: 10, totalKeystrokes: 10, elapsedMs: 0 });
    expect(s.wpm).toBe(0);
  });

  it('returns zero accuracy when no keystrokes', () => {
    const s = computeStats({ correctChars: 0, totalKeystrokes: 0, elapsedMs: 1000 });
    expect(s.accuracy).toBe(0);
  });
});

describe('computeCpm', () => {
  it('computes characters per minute', () => {
    expect(computeCpm(30, 60000)).toBe(30);
  });

  it('returns zero when no time has elapsed', () => {
    expect(computeCpm(30, 0)).toBe(0);
  });
});
