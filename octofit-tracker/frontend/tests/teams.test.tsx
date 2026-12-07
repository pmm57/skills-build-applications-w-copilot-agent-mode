import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Teams from '../src/components/Teams.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('shows team details and member counts from the API', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
    teams: [{ name: 'Octocats', mascot: 'Mona', members: ['user1', 'user2'] }],
  }), { status: 200 })));

  render(<Teams />);

  expect(await screen.findByText(/Octocats \(Mona\): 2 members/)).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/teams$/));
});
