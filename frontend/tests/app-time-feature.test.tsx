import { act, cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import App from '../src/App';

describe('home page time-based feature', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
  });

  it('updates the featured meal and copy when the Nairobi meal period changes', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-27T10:59:59+03:00'));
    render(
      <MemoryRouter>
        <App />
      </MemoryRouter>,
    );

    expect(screen.getByText('Start your morning right')).toBeInTheDocument();
    expect(screen.getByText('African Tea')).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(1050);
    });

    expect(screen.getByText('Made for your midday')).toBeInTheDocument();
    expect(screen.getByText('Ugali Beef')).toBeInTheDocument();
  });
});
