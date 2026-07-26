import { describe, it, expect, beforeEach } from 'vitest';
import { loadLocal, saveLocal } from './localStore';
import { emptyProgress } from './progress';

describe('localStore', () => {
  beforeEach(() => localStorage.clear());

  it('returns empty progress when nothing is stored', () => {
    expect(loadLocal()).toEqual(emptyProgress());
  });

  it('round-trips saved progress', () => {
    const p = { ...emptyProgress(), streak: 5, lastPracticed: '2026-07-26' };
    saveLocal(p);
    expect(loadLocal()).toEqual(p);
  });

  it('recovers from corrupt storage', () => {
    localStorage.setItem('typing-practice-progress', '{not json');
    expect(loadLocal()).toEqual(emptyProgress());
  });
});
