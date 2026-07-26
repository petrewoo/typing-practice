import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';
import { getLesson } from './content/lessons';

describe('App', () => {
  beforeEach(() => localStorage.clear());

  it('shows the home screen with both tracks', () => {
    render(<App />);
    expect(screen.getByText('打字练习')).toBeInTheDocument();
    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.getByText('中文')).toBeInTheDocument();
  });

  it('opens a lesson and returns home', () => {
    render(<App />);
    fireEvent.click(screen.getByText(/Home Row Words/));
    expect(screen.getByText('← 返回')).toBeInTheDocument();
    fireEvent.click(screen.getByText('← 返回'));
    expect(screen.getByText('打字练习')).toBeInTheDocument();
  });

  it('persists lesson completion and streak across a remount', () => {
    const first = render(<App />);
    fireEvent.click(screen.getByText(/Home Row Words/));

    const input = screen.getByLabelText('typing-input');
    const lesson = getLesson('en-homerow-1')!;
    for (const prompt of lesson.prompts) {
      fireEvent.change(input, { target: { value: prompt } });
    }

    expect(screen.getByText('打字练习')).toBeInTheDocument();
    expect(screen.getByText('🔥 连续练习 1 天')).toBeInTheDocument();
    const lessonButton = screen.getByRole('button', { name: /Home Row Words/ });
    expect(lessonButton.textContent).toContain('✅');

    first.unmount();

    render(<App />);
    const lessonButtonAfterRemount = screen.getByRole('button', { name: /Home Row Words/ });
    expect(lessonButtonAfterRemount.textContent).toContain('✅');
    expect(screen.getByText('🔥 连续练习 1 天')).toBeInTheDocument();
  });
});
