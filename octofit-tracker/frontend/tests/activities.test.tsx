import '@testing-library/jest-dom/vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import Activities from '../src/components/Activities.js';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it('announces loading while activities are requested', () => {
  vi.stubGlobal('fetch', vi.fn(() => new Promise<Response>(() => {})));

  render(<Activities />);

  expect(screen.getByRole('status')).toHaveTextContent(/loading activities/i);
});

it('shows activity details returned by the API', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
    activities: [{ type: 'run', minutes: 30, points: 30 }],
  }), { status: 200 })));

  render(<Activities />);

  expect(await screen.findByText('run: 30 minutes, 30 points')).toBeInTheDocument();
  expect(fetch).toHaveBeenCalledWith(expect.stringMatching(/\/api\/activities$/));
});

it('shows an empty message when there are no activities', async () => {
  vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({
    activities: [],
  }), { status: 200 })));

  render(<Activities />);

  expect(await screen.findByText(/no activities/i)).toBeInTheDocument();
});

it('announces a network error', async () => {
  vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));

  render(<Activities />);

  expect(await screen.findByRole('alert')).toHaveTextContent(/unable to load activities/i);
});
