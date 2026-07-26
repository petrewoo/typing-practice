import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { EnglishPractice } from './EnglishPractice';
import type { Lesson } from '../content/types';

const lesson: Lesson = {
  id: 'test-en',
  track: 'english',
  title: 'Test',
  prompts: ['as', 'ask'],
};

describe('EnglishPractice', () => {
  it('calls onComplete with accuracy 1 after all prompts typed correctly', () => {
    const onComplete = vi.fn();
    render(<EnglishPractice lesson={lesson} onComplete={onComplete} onExit={() => {}} />);
    const input = screen.getByLabelText('typing-input');
    fireEvent.change(input, { target: { value: 'as' } });
    fireEvent.change(input, { target: { value: 'ask' } });
    expect(onComplete).toHaveBeenCalledTimes(1);
    expect(onComplete.mock.calls[0][1]).toBe(1);
  });

  it('calls onExit when the back button is clicked', () => {
    const onExit = vi.fn();
    render(<EnglishPractice lesson={lesson} onComplete={() => {}} onExit={onExit} />);
    fireEvent.click(screen.getByText('← 返回'));
    expect(onExit).toHaveBeenCalledTimes(1);
  });
});
