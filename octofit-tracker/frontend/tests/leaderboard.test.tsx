import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Leaderboard from '../src/components/Leaderboard.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('shows leaderboard ranks and scores from the API', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
    leaderboard: [
      { teamName: 'Robocats', totalPoints: 90, rank: 1 },
      { teamName: 'Octocats', totalPoints: 60, rank: 2 },
    ],
  }), { status: 200 })));

  render(<Leaderboard />);

  expect(await screen.findByText('Rank 1: Robocats - 90 points')).toBeInTheDocument();
  expect(screen.getByText('Rank 2: Octocats - 60 points')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/leaderboard$/));
});
