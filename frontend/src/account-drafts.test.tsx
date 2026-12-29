import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { json, openAt } from './test/app';
import { type } from './test/dialog';

// #465: unsent text in the browser and the shared sign-in. The sign-in only exists under the real domain, so the test
// names an origin, and the sign-out address is a hash, which jsdom can open.
vi.mock('./auth-origin', () => ({ authOrigin: () => 'https://auth.example.com' }));
vi.mock('@sirloinbh/auth-client', async (original) => ({
  ...(await original<typeof import('@sirloinbh/auth-client')>()),
  signOutUrl: () => '#signed-out',
}));

afterEach(cleanup);

const DRAFT = 'journal-draft:essay:1';
const essay = {
  id: 1,
  title: 'Test essay',
  body: 'Saved test text',
  writtenDate: '2026-12-01',
  status: 'draft',
  tags: [],
  createdAt: '2026-12-01T00:00:00Z',
  updatedAt: 'v1',
};

let userId: string;
beforeEach(() => {
  userId = 'user-a';
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init: { method?: string } = {}) => {
      if (path === '/api/me') {
        const user = { id: userId, name: 'Test User', email: 'test@example.com', plan: 'free' };
        return Promise.resolve(json({ user }));
      }
      if (path === '/api/health') return Promise.resolve(json({ today: '2026-12-30' }));
      // The save never answers, so typed text stays unsent.
      if (init.method === 'PATCH') return new Promise(() => undefined);
      if (path === '/api/essays/1') return Promise.resolve(json(essay));
      if (path === '/api/essays/tags') return Promise.resolve(json({ tags: [] }));
      return Promise.resolve(json({ essays: [], items: [], total: 0, nextOffset: null }));
    }),
  );
});

const body = () => screen.findByLabelText<HTMLTextAreaElement>('Text (Markdown)');

async function pressSignOut() {
  const trigger = await screen.findByRole('button', { name: 'Account menu for Test User' });
  fireEvent.keyDown(trigger, { key: 'Enter' });
  fireEvent.click(await screen.findByRole('menuitem', { name: 'Sign out' }));
}

async function openWithUnsentText() {
  openAt('/essays/1');
  await body();
  type(within(document.body), 'Text (Markdown)', 'Unsent test text');
  await waitFor(() => expect(localStorage.getItem(DRAFT)).toContain('Unsent test text'));
}

test('a sign-out with unsent text asks first, and staying keeps the text', async () => {
  await openWithUnsentText();
  await pressSignOut();
  const dialog = within(await screen.findByRole('dialog'));
  fireEvent.click(dialog.getByRole('button', { name: 'Stay signed in' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(localStorage.getItem(DRAFT)).toContain('Unsent test text');
  expect(window.location.hash).toBe('');
});

test('after the confirmed sign-out no text is left, also when the open editor changes once more', async () => {
  await openWithUnsentText();
  await pressSignOut();
  const dialog = within(await screen.findByRole('dialog'));
  fireEvent.click(dialog.getByRole('button', { name: 'Sign out and remove the text' }));
  await waitFor(() => expect(window.location.hash).toBe('#signed-out'));
  type(within(document.body), 'Text (Markdown)', 'Typed while leaving');
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(Object.keys(localStorage).filter((key) => key.startsWith('journal-draft'))).toEqual([]);
});

test('a sign-out without unsent text asks nothing', async () => {
  openAt('/essays/1');
  await body();
  await pressSignOut();
  await waitFor(() => expect(window.location.hash).toBe('#signed-out'));
  expect(screen.queryByRole('dialog')).toBeNull();
});

test('a session that ended without a sign-out: the same user gets the text back, another user never does', async () => {
  await openWithUnsentText();
  const kept = localStorage.getItem(DRAFT);
  // The page goes away with its session; only the browser storage is left.
  cleanup();
  localStorage.setItem(DRAFT, kept ?? '');
  openAt('/essays/1');
  expect(await body()).toHaveValue('Unsent test text');

  cleanup();
  localStorage.setItem(DRAFT, kept ?? '');
  userId = 'user-b';
  openAt('/essays/1');
  expect(await body()).toHaveValue('Saved test text');
  expect(localStorage.getItem(DRAFT)).toBeNull();
});

test('a page left open while another user signs in elsewhere adds no text', async () => {
  await openWithUnsentText();
  localStorage.removeItem(DRAFT);
  localStorage.setItem('journal-draft-owner', 'user-b');
  type(within(document.body), 'Text (Markdown)', 'More test text');
  await waitFor(() =>
    expect(screen.getByLabelText('Text (Markdown)')).toHaveValue('More test text'),
  );
  expect(localStorage.getItem(DRAFT)).toBeNull();
});
