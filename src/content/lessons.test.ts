import { describe, it, expect } from 'vitest';
import { lessons, getLesson, lessonsByTrack } from './lessons';

describe('content', () => {
  it('has one english and one chinese starter lesson', () => {
    expect(lessonsByTrack('english')).toHaveLength(1);
    expect(lessonsByTrack('chinese')).toHaveLength(1);
  });

  it('looks up a lesson by id', () => {
    const l = getLesson('en-homerow-1');
    expect(l?.track).toBe('english');
    expect(l?.prompts.length).toBeGreaterThan(0);
  });

  it('returns undefined for an unknown id', () => {
    expect(getLesson('nope')).toBeUndefined();
  });

  it('exposes every lesson in the flat list', () => {
    expect(lessons.length).toBe(2);
  });
});
