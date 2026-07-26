import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import App from './App';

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
});
