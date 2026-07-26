import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChinesePractice } from './ChinesePractice';
import type { Lesson } from '../content/types';

const lesson: Lesson = {
  id: 'test-zh',
  track: 'chinese',
  title: '测试',
  prompts: ['你', '好'],
};

describe('ChinesePractice', () => {
  it('advances through prompts and completes when final chars match', () => {
    const onComplete = vi.fn();
    render(<ChinesePractice lesson={lesson} onComplete={onComplete} onExit={() => {}} />);
    const input = screen.getByLabelText('typing-input');
    fireEvent.change(input, { target: { value: '你' } });
    fireEvent.change(input, { target: { value: '好' } });
    expect(onComplete).toHaveBeenCalledTimes(1);
  });
});
