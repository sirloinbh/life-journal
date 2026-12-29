import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, expect, test, vi } from 'vitest';

import { json, openAt } from './test/app';
import { sidebarMenu } from './test/menu';

// #443: Statistics and Calendar stand for pages whose chunk may fail (one per test, since a loaded page stays loaded),
// and Study terms for one that throws while it renders.
const chunk = vi.hoisted(() => ({ fails: true, asked: 0 }));
vi.mock('./pages', async (original) => {
  const { lazyPage } = await import('./lib/lazy-page');
  const mayFail = (text: string) =>
    lazyPage(() => {
      chunk.asked += 1;
      return chunk.fails
        ? Promise.reject(new TypeError('Failed to fetch dynamically imported module'))
        : Promise.resolve(() => <p>{text}</p>);
    });
  return {
    ...(await original<typeof import('./pages')>()),
    Stats: mayFail('Statistics are here'),
    Calendar: mayFail('The calendar is here'),
    TermsStudy: () => {
      throw new Error('Render failed');
    },
  };
});

beforeEach(() => {
  chunk.fails = true;
  chunk.asked = 0;
  // React reports each caught error on the console.
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string) =>
      Promise.resolve(
        path === '/api/health'
          ? json({ today: '2026-12-30' })
          : json({ items: [], essays: [], tags: [], total: 0, nextOffset: null }),
      ),
    ),
  );
});

const open = (name: string) => fireEvent.click(within(sidebarMenu()).getByRole('link', { name }));
const failure = () => screen.findByText('This page could not be opened');

test('a failed chunk keeps the menu, and Try again loads the page once the import works', async () => {
  openAt('/stats');
  await failure();
  expect(chunk.asked).toBe(1);
  expect(within(sidebarMenu()).getByRole('link', { name: 'Essays' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument();

  // Still failing: the message comes back, after exactly one more request.
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await waitFor(() => expect(chunk.asked).toBe(2));
  await failure();

  chunk.fails = false;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('Statistics are here')).toBeInTheDocument();
  expect(chunk.asked).toBe(3);
});

test('another page opens from the menu after a failure, and the failed one is tried again on the way back', async () => {
  openAt('/calendar');
  await failure();
  open('Essays');
  expect(await screen.findByRole('heading', { level: 1, name: 'Essays' })).toBeInTheDocument();
  expect(screen.queryByText('This page could not be opened')).toBeNull();
  chunk.fails = false;
  open('Calendar');
  expect(await screen.findByText('The calendar is here')).toBeInTheDocument();
});

test('an error while a page renders keeps the menu too', async () => {
  openAt('/terms');
  await failure();
  open('Essays');
  expect(await screen.findByRole('heading', { level: 1, name: 'Essays' })).toBeInTheDocument();
});
