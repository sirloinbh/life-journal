import { cleanup, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, expect, test, vi } from 'vitest';

import { json, openAt } from './test/app';
import { at } from './test/at';
import { findLive } from './test/live';

// #1318: the phone share sheet opens /share with the shared text. The service worker keeps a POST in IndexedDB; a
// plain GET with title, text and url reaches the same page, which is what these tests use.

afterEach(cleanup);

function fakeApi() {
  const writes: { path: string; body: unknown }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init: { method?: string; body?: string } = {}) => {
      if (path === '/api/health') return Promise.resolve(json({ today: '2026-11-02' }));
      if (init.method === 'POST') {
        writes.push({ path, body: JSON.parse(init.body ?? 'null') });
        return Promise.resolve(json({ id: 1, ...JSON.parse(init.body ?? '{}') }, 201));
      }
      return Promise.resolve(json({ items: [], nextOffset: null, total: 0 }));
    }),
  );
  return writes;
}

test('shared text fills the form and nothing is written until Save', async () => {
  const writes = fakeApi();
  openAt('/share?title=A%20good%20book&url=https%3A%2F%2Fexample.com%2Fbook');
  const title = await screen.findByLabelText<HTMLInputElement>('Title');
  expect(title.value).toBe('A good book');
  expect(screen.getByLabelText<HTMLInputElement>('Link (optional)').value).toBe(
    'https://example.com/book',
  );
  expect(writes).toEqual([]);
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(writes).toHaveLength(1));
  expect(at(writes, 0).path).toBe('/api/items');
  expect(at(writes, 0).body).toMatchObject({
    title: 'A good book',
    status: 'wishlist',
    link: 'https://example.com/book',
  });
});

test('a category with types asks for one before saving', async () => {
  const writes = fakeApi();
  openAt('/share?text=Dune');
  await screen.findByLabelText('Title');
  fireEvent.change(screen.getByLabelText('Category'), { target: { value: 'screen' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect((await findLive('alert')).textContent).toBe('Choose a type');
  expect(writes).toEqual([]);
});

test('an empty share says so', async () => {
  fakeApi();
  openAt('/share');
  expect(await screen.findByText(/Nothing was shared/)).toBeTruthy();
});

test('a share the worker could not read shows an error', async () => {
  fakeApi();
  openAt('/share?failed=1');
  expect((await findLive('alert')).textContent).toContain('could not be read');
});
