import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import type { ReportSummary } from './book-report-data';
import { json, openAt } from './test/app';
import { at } from './test/at';

// #235, #273: the Week and 12-week views. 2026-11-10 is a Tuesday, so its week is 2026-11-08 to 2026-11-14.
const TODAY = '2026-11-10';

type FakeReport = ReportSummary;
const DEFAULT_REPORTS: FakeReport[] = [
  { weekStart: '2026-11-08', itemId: null, bookTitle: 'Human Acts', excerpt: 'x', textLength: 1 },
  {
    weekStart: '2026-10-25',
    itemId: null,
    bookTitle: 'The Vegetarian',
    excerpt: 'y',
    textLength: 1,
  },
];

function fakeApi(reports: FakeReport[] = DEFAULT_REPORTS) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-10T03:00:00Z'));
  const asked: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string) => {
      asked.push(path);
      if (path === '/api/health') return Promise.resolve(json({ today: TODAY }));
      if (path === '/api/book-reports/2026-11-08') {
        return Promise.resolve(
          json({
            weekStart: '2026-11-08',
            itemId: null,
            bookTitle: 'Human Acts',
            body: 'A hard book.\nSecond line',
          }),
        );
      }
      if (path.startsWith('/api/book-reports/')) {
        return Promise.resolve(json({ error: 'Book report not found' }, 404));
      }
      if (path.startsWith('/api/book-reports?from=')) {
        return Promise.resolve(json({ reports }));
      }
      if (path.startsWith('/api/calendar?month=')) {
        return Promise.resolve(
          json({
            month: path.slice(-7),
            items: [
              { id: 7, category: 'movies', title: 'Dune', completedDate: '2026-11-10' },
              { id: 8, category: 'books', title: 'Out of week', completedDate: '2026-11-20' },
            ],
          }),
        );
      }
      return Promise.resolve(json({ error: 'not faked' }, 404));
    }),
  );
  return asked;
}

test('the week shows its book report and what was completed each day', async () => {
  const asked = fakeApi();
  openAt('/dashboard/week');
  await waitFor(() => expect(window.location.pathname).toBe('/dashboard/week/2026-11-08'));
  const days = await screen.findByRole('list', { name: 'Days of the week' });
  const report = screen.getByRole('region', { name: 'Book report' });
  expect(within(report).getByText('Human Acts')).toBeInTheDocument();
  expect(within(report).getByText('A hard book.')).toBeInTheDocument();
  expect(within(report).getByRole('link')).toHaveAttribute('href', '/book-report/2026-11-08');
  expect(within(days).getByRole('link', { name: 'Dune' })).toBeInTheDocument();
  expect(within(days).queryByText('Out of week')).toBeNull();
  expect(within(days).getAllByText('Nothing completed')).toHaveLength(6);
  expect(asked).toContain('/api/book-reports/2026-11-08');
  expect(asked.some((path) => path.startsWith('/api/journal'))).toBe(false);
  // Today's week has no next week.
  expect(screen.queryByRole('link', { name: 'Next week' })).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: 'Previous week' }));
  await waitFor(() => expect(window.location.pathname).toBe('/dashboard/week/2026-11-01'));
  expect(await screen.findByRole('link', { name: 'Next week' })).toBeInTheDocument();
  // A week without a report offers to write it.
  expect(
    await screen.findByRole('link', { name: 'No report this week. Write it' }),
  ).toHaveAttribute('href', '/book-report/2026-11-01');
});

test('a date inside a week or a wrong date goes to the Sunday that starts the week', async () => {
  fakeApi();
  openAt('/dashboard/week/2026-11-12');
  await waitFor(() => expect(window.location.pathname).toBe('/dashboard/week/2026-11-08'));
});

test('12 weeks show the report of each week and open the week', async () => {
  fakeApi();
  openAt('/dashboard/weeks');
  const weeks = await screen.findByRole('list', { name: 'Weeks' });
  expect(within(weeks).getAllByRole('listitem')).toHaveLength(12);
  const latest = at(within(weeks).getAllByRole('link'), 0);
  expect(latest).toHaveTextContent('Report: Human Acts');
  expect(within(weeks).getAllByRole('link')[2]).toHaveTextContent('Report: The Vegetarian');
  expect(within(weeks).getAllByText('No report')).toHaveLength(10);
  fireEvent.click(latest);
  await waitFor(() => expect(window.location.pathname).toBe('/dashboard/week/2026-11-08'));
});

test('the old Week and 12 weeks addresses move to the Dashboard views with their date (#1215)', async () => {
  fakeApi();
  openAt('/week/2026-11-08');
  await waitFor(() => expect(window.location.pathname).toBe('/dashboard/week/2026-11-08'));
});

test('the old 12 weeks address moves to the Dashboard view (#1215)', async () => {
  fakeApi();
  openAt('/weeks');
  await waitFor(() => expect(window.location.pathname).toBe('/dashboard/weeks'));
  expect(await screen.findByRole('list', { name: 'Weeks' })).toBeInTheDocument();
});

test('four consecutive weeks show a streak of 4, the right cells, a timeline and a text alternative (#337)', async () => {
  const long = { excerpt: 'A long enough report about the book.', textLength: 184 };
  fakeApi([
    { weekStart: '2026-11-08', itemId: null, bookTitle: 'Human Acts', ...long },
    { weekStart: '2026-11-01', itemId: null, bookTitle: 'The Vegetarian', ...long },
    {
      weekStart: '2026-10-25',
      itemId: null,
      bookTitle: 'Greek Lessons',
      excerpt: 'short',
      textLength: 5,
    },
    { weekStart: '2026-10-18', itemId: null, bookTitle: 'Pachinko', ...long },
  ]);
  openAt('/dashboard/weeks');
  expect(await screen.findByText('4 weeks streak')).toBeInTheDocument();
  expect(screen.getByText('Best 4')).toBeInTheDocument();

  const cells = within(screen.getByRole('list', { name: 'Report heatmap' })).getAllByRole('link');
  expect(cells).toHaveLength(12);
  expect(cells[11]).toHaveAccessibleName('Nov 8, 2026 to Nov 14, 2026: Report written');
  expect(cells[9]).toHaveAccessibleName('Oct 25, 2026 to Oct 31, 2026: Short report');
  expect(cells[7]).toHaveAccessibleName('Oct 11, 2026 to Oct 17, 2026: No report');

  const timeline = screen.getByRole('list', { name: 'Reports, newest first' });
  const items = within(timeline).getAllByRole('listitem');
  expect(items).toHaveLength(4);
  expect(items[0]).toHaveTextContent('Human Acts');
  expect(items[2]).toHaveTextContent('short');
});

test('the book report page shows the streak (#337)', async () => {
  fakeApi();
  openAt('/book-report/2026-11-08');
  expect(await screen.findByText('1 week streak')).toBeInTheDocument();
});
