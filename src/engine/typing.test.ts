import { describe, it, expect } from 'vitest';
import { evaluateTyping } from './typing';

describe('evaluateTyping', () => {
  it('marks pending chars beyond what is typed', () => {
    const r = evaluateTyping('asdf', 'as');
    expect(r.statuses).toEqual(['correct', 'correct', 'pending', 'pending']);
    expect(r.cursor).toBe(2);
    expect(r.isComplete).toBe(false);
  });

  it('marks a wrong char incorrect', () => {
    const r = evaluateTyping('asdf', 'axdf');
    expect(r.statuses).toEqual(['correct', 'incorrect', 'correct', 'correct']);
    expect(r.isComplete).toBe(false);
  });

  it('is complete only when fully and correctly typed', () => {
    const r = evaluateTyping('asdf', 'asdf');
    expect(r.isComplete).toBe(true);
    expect(r.cursor).toBe(4);
  });

  it('clamps the cursor when overtyped beyond the target', () => {
    const r = evaluateTyping('as', 'asdf');
    expect(r.cursor).toBe(2);
    expect(r.cursor).toBeLessThanOrEqual(r.statuses.length);
    expect(r.isComplete).toBe(false);
  });

  it('handles empty input and empty target', () => {
    expect(evaluateTyping('', '')).toEqual({ statuses: [], cursor: 0, isComplete: true });
    expect(evaluateTyping('as', '').cursor).toBe(0);
  });
});
