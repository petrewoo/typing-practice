import { describe, it, expect } from 'vitest';
import { evaluateChinese } from './chinese';

describe('evaluateChinese', () => {
  it('counts leading matched characters and stays a prefix', () => {
    const r = evaluateChinese('你好', '你');
    expect(r.matchedCount).toBe(1);
    expect(r.isPrefix).toBe(true);
    expect(r.isComplete).toBe(false);
  });

  it('is complete when the full target is produced', () => {
    const r = evaluateChinese('你好', '你好');
    expect(r.matchedCount).toBe(2);
    expect(r.isComplete).toBe(true);
  });

  it('flags a wrong character as not a prefix', () => {
    const r = evaluateChinese('你好', '你们');
    expect(r.matchedCount).toBe(1);
    expect(r.isPrefix).toBe(false);
    expect(r.isComplete).toBe(false);
  });

  it('treats empty input as a valid prefix', () => {
    const r = evaluateChinese('你好', '');
    expect(r.matchedCount).toBe(0);
    expect(r.isPrefix).toBe(true);
    expect(r.isComplete).toBe(false);
  });
});
