import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { json, openAt } from './test/app';
import { dialogClosed, openDialog, type } from './test/dialog';
import { fakeItemsApi } from './test/items-api';
import { sidebarMenu } from './test/menu';

// #434: the views built from items ask again after an item write, although their data still counts as fresh.

const EMPTY_YEAR = { completed: 0, spendingKrw: 0, months: [], categories: [], topRated: [] };

const VIEWS = [
  { menu: 'Calendar', asks: '/api/calendar?month=' },
  { menu: 'Statistics', asks: '/api/stats?year=' },
  { menu: 'Book report', asks: '/api/items?category=reading' },
  // The Dashboard opens the week view, which reads the calendar's months.
  { menu: 'Dashboard', asks: '/api/calendar?month=' },
];

for (const { menu, asks } of VIEWS) {
  test(`${menu} asks again after an item change, and only then, within the cache time`, async () => {
    const api = fakeItemsApi([{ title: 'Old title' }]);
    const items = globalThis.fetch as unknown as (path: string, init?: object) => Promise<Response>;
    const asked: string[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn((path: string, init?: object) => {
        asked.push(path);
        // Good answers: a view whose load failed would ask again anyway.
        const month = /^\/api\/calendar\?month=(.+)$/.exec(path)?.[1];
        if (month) return Promise.resolve(json({ month, items: [] }));
        const year = /^\/api\/stats\?year=(.+)$/.exec(path)?.[1];
        if (year) return Promise.resolve(json({ ...EMPTY_YEAR, year }));
        if (path.startsWith('/api/book-reports/')) {
          return Promise.resolve(json({ error: 'Book report not found' }, 404));
        }
        if (path.startsWith('/api/book-reports')) return Promise.resolve(json({ reports: [] }));
        return items(path, init);
      }),
    );
    const count = () => asked.filter((path) => path.startsWith(asks)).length;
    const open = (name: string) =>
      fireEvent.click(within(sidebarMenu()).getByRole('link', { name }));

    openAt('/bucket-list/reading', { staleTime: 30_000 });
    await screen.findByText('Old title');
    open(menu);
    await waitFor(() => expect(count()).toBeGreaterThan(0));
    await waitFor(() => expect(screen.queryByRole('status', { name: /^Loading/ })).toBeNull());
    const first = count();
    open('Bucket list');
    await screen.findByText('Old title');
    open(menu);
    await screen.findByRole('heading', { level: 1, name: menu });
    expect(count()).toBe(first);

    open('Bucket list');
    const dialog = await openDialog('Edit Old title');
    expect(count()).toBe(first);
    type(dialog, 'Title', 'New title');
    fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
    await dialogClosed();
    // The view is not on screen: the save does not load it.
    expect(count()).toBe(first);
    expect(api.requests).toHaveLength(1);

    open(menu);
    await waitFor(() => expect(count()).toBeGreaterThan(first));
  });
}
