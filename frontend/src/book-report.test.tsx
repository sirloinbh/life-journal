import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { gate, json, openAt } from './test/app';

type Report = {
  weekStart: string;
  itemId: number | null;
  bookTitle: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

// 2026-11-10 is a Tuesday, so the current week starts on Sunday 2026-11-08.
const TODAY = '2026-11-10';
const THIS_WEEK = '2026-11-08';
const LAST_WEEK = '2026-11-01';

// An in-memory book report API. Its reports outlive a render, like the server's do across a reload.
function fakeApi(initial: Record<string, string> = {}) {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-11-10T03:00:00Z'));
  const reports = new Map<string, Report>(
    Object.entries(initial).map(([week, body]) => [
      week,
      {
        weekStart: week,
        itemId: null,
        bookTitle: 'Saved book',
        body,
        createdAt: `${week}T12:00:00Z`,
        updatedAt: `${week}T12:00:00Z`,
      },
    ]),
  );
  const writes: { method: string; path: string; body?: unknown }[] = [];
  const api = { reports, writes, failSave: null as string | null };
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init: { method?: string; body?: string } = {}) => {
      const method = init.method ?? 'GET';
      if (path === '/api/health') return Promise.resolve(json({ today: TODAY }));
      if (path.startsWith('/api/items?')) {
        return Promise.resolve(
          json({
            items: [
              { id: 3, title: 'Human Acts' },
              { id: 5, title: 'The Vegetarian' },
            ],
            nextOffset: null,
            total: 2,
          }),
        );
      }
      const week = /^\/api\/book-reports\/(\d{4}-\d{2}-\d{2})$/.exec(path)?.[1];
      if (!week) return Promise.resolve(json({ error: 'API not found' }, 404));
      const found = reports.get(week);
      if (method === 'GET') {
        return Promise.resolve(found ? json(found) : json({ error: 'Book report not found' }, 404));
      }
      const body = init.body
        ? (JSON.parse(init.body) as { itemId: number | null; bookTitle: string; body: string })
        : undefined;
      writes.push({ method, path, body });
      if (method === 'DELETE') {
        if (!found) return Promise.resolve(json({ error: 'Book report not found' }, 404));
        reports.delete(week);
        return Promise.resolve(json(undefined, 204));
      }
      if (api.failSave) return Promise.resolve(json({ error: api.failSave }, 400));
      const now = new Date().toISOString();
      const report = {
        weekStart: week,
        itemId: body?.itemId ?? null,
        bookTitle: (body?.bookTitle ?? '').trim(),
        body: (body?.body ?? '').trim(),
        createdAt: found?.createdAt ?? now,
        updatedAt: now,
      };
      reports.set(week, report);
      return Promise.resolve(json(report, found ? 200 : 201));
    }),
  );
  return api;
}

const editor = () => screen.findByLabelText(/^Report for the week of /);

test('the page opens on this week, and a bad or future week goes there', async () => {
  fakeApi();
  openAt('/book-report');
  await waitFor(() => expect(window.location.pathname).toBe(`/book-report/${THIS_WEEK}`));
  expect(await editor()).toHaveAccessibleName('Report for the week of Nov 8, 2026');
  expect(screen.getByText('Week of Nov 8, 2026 to Nov 14, 2026')).toBeInTheDocument();
  // No report yet, so nothing to delete; this week has no next week.
  expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
  expect(screen.queryByRole('link', { name: 'Next week' })).toBeNull();

  for (const bad of ['2026-11-09', '2026-11-15', '2026-02-30', 'soon']) {
    cleanup();
    openAt(`/book-report/${bad}`);
    await waitFor(() => expect(window.location.pathname).toBe(`/book-report/${THIS_WEEK}`));
  }
});

test('writing a report keeps it after a reload, and the next week has its own', async () => {
  const api = fakeApi();
  openAt(`/book-report/${THIS_WEEK}`);
  const field = await editor();
  fireEvent.change(screen.getByLabelText('Book title'), { target: { value: '  채식주의자 ' } });
  fireEvent.change(field, { target: { value: '  A quiet read.\nStrong ending.  ' } });
  expect(screen.getByText(/^Unsaved changes/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Saved')).toBeInTheDocument();
  expect(field).toHaveValue('A quiet read.\nStrong ending.');
  expect(screen.queryByText(/^Unsaved changes/)).toBeNull();
  expect(api.writes).toEqual([
    {
      method: 'PUT',
      path: `/api/book-reports/${THIS_WEEK}`,
      body: { itemId: null, bookTitle: '  채식주의자 ', body: '  A quiet read.\nStrong ending.  ' },
    },
  ]);

  cleanup();
  openAt(`/book-report/${THIS_WEEK}`);
  expect(await editor()).toHaveValue('A quiet read.\nStrong ending.');
  expect(screen.getByLabelText('Book title')).toHaveValue('채식주의자');

  // The previous week is empty and keeps its own text.
  fireEvent.click(screen.getByRole('link', { name: 'Previous week' }));
  await waitFor(() => expect(window.location.pathname).toBe(`/book-report/${LAST_WEEK}`));
  await waitFor(async () => expect(await editor()).toHaveValue(''));
  expect(screen.getByLabelText('Book title')).toHaveValue('');
  expect(screen.getByRole('link', { name: 'Next week' })).toBeInTheDocument();
});

test('picking a reading item fills the title and sends the item', async () => {
  const api = fakeApi();
  openAt(`/book-report/${THIS_WEEK}`);
  const field = await editor();
  const picker = await screen.findByLabelText('Reading item (optional)');
  await waitFor(() => expect(picker).toBeEnabled());
  fireEvent.change(picker, { target: { value: '5' } });
  expect(screen.getByLabelText('Book title')).toHaveValue('The Vegetarian');
  fireEvent.change(field, { target: { value: 'Notes' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Saved')).toBeInTheDocument();
  expect(api.writes[0]?.body).toEqual({ itemId: 5, bookTitle: 'The Vegetarian', body: 'Notes' });
  expect(picker).toHaveValue('5');
});

test('a refused save shows the server message and keeps the text', async () => {
  const api = fakeApi();
  api.failSave = 'Book title is required';
  openAt(`/book-report/${THIS_WEEK}`);
  const field = await editor();
  fireEvent.change(field, { target: { value: 'Notes' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Book title is required')).toBeInTheDocument();
  expect(field).toHaveValue('Notes');
  expect(screen.getByText(/^Unsaved changes/)).toBeInTheDocument();
});

test('deleting a report asks first and clears the editor', async () => {
  const api = fakeApi({ [THIS_WEEK]: 'Old report' });
  openAt(`/book-report/${THIS_WEEK}`);
  const field = await editor();
  await waitFor(() => expect(field).toHaveValue('Old report'));
  fireEvent.click(screen.getByRole('button', { name: 'Delete' }));
  const dialog = within(await screen.findByRole('dialog'));
  expect(dialog.getByText('Delete this report?')).toBeInTheDocument();
  fireEvent.click(dialog.getByRole('button', { name: 'Delete' }));
  expect(await screen.findByText('Deleted')).toBeInTheDocument();
  expect(field).toHaveValue('');
  expect(api.reports.size).toBe(0);
  expect(screen.queryByRole('button', { name: 'Delete' })).toBeNull();
});

// #432: another device saved a newer report while this page still shows its earlier copy.
async function reportChangedElsewhere(typed?: string) {
  const api = fakeApi({ [THIS_WEEK]: 'Old report' });
  const client = openAt(`/book-report/${THIS_WEEK}`);
  const field = await editor();
  if (typed) fireEvent.change(field, { target: { value: typed } });
  const old = api.reports.get(THIS_WEEK) as Report;
  api.reports.set(THIS_WEEK, { ...old, body: 'Newer report', updatedAt: '2026-11-10T01:00:00Z' });
  await client.invalidateQueries();
  return { api, field };
}

test('an untouched report shows the newer text once it arrives (#432)', async () => {
  const { field } = await reportChangedElsewhere();
  await waitFor(() => expect(field).toHaveValue('Newer report'));
  expect(screen.queryByText(/^Unsaved changes/)).toBeNull();
});

test('a typed report and a newer one are both kept until the person chooses (#432)', async () => {
  const { api, field } = await reportChangedElsewhere('Mine');
  expect(await screen.findByText(/changed somewhere else/)).toBeInTheDocument();
  expect(field).toHaveValue('Mine');
  expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  fireEvent.click(screen.getByRole('button', { name: 'Keep my text' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Saved')).toBeInTheDocument();
  expect(api.reports.get(THIS_WEEK)?.body).toBe('Mine');
});

const closing = () => {
  const event = new Event('beforeunload', { cancelable: true });
  window.dispatchEvent(event);
  return event.defaultPrevented;
};

test('unsaved text comes back after another week, another page, and a reload (#431)', async () => {
  const api = fakeApi();
  openAt(`/book-report/${THIS_WEEK}`);
  const field = await editor();
  expect(closing()).toBe(false);
  fireEvent.change(field, { target: { value: 'Not saved yet' } });
  fireEvent.change(screen.getByLabelText('Book title'), { target: { value: 'Half a title' } });
  expect(closing()).toBe(true);

  fireEvent.click(screen.getByRole('link', { name: 'Previous week' }));
  await waitFor(() => expect(window.location.pathname).toBe(`/book-report/${LAST_WEEK}`));
  await waitFor(async () => expect(await editor()).toHaveValue(''));
  fireEvent.click(screen.getByRole('link', { name: 'Next week' }));
  await waitFor(async () => expect(await editor()).toHaveValue('Not saved yet'));

  cleanup();
  openAt(`/book-report/${THIS_WEEK}`);
  expect(await editor()).toHaveValue('Not saved yet');
  expect(screen.getByLabelText('Book title')).toHaveValue('Half a title');
  expect(screen.getByText('Unsaved changes, kept in this browser')).toBeInTheDocument();
  expect(api.writes).toEqual([]);

  // Once saved, nothing is left in the browser.
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  expect(await screen.findByText('Saved')).toBeInTheDocument();
  expect(localStorage.getItem(`journal-draft:report:${THIS_WEEK}`)).toBeNull();
  expect(closing()).toBe(false);
});

test('unsaved changes can be discarded (#431)', async () => {
  fakeApi({ [THIS_WEEK]: 'Saved report' });
  openAt(`/book-report/${THIS_WEEK}`);
  const field = await editor();
  fireEvent.change(field, { target: { value: 'A bad idea' } });
  fireEvent.click(screen.getByRole('button', { name: 'Discard changes' }));
  const dialog = within(await screen.findByRole('dialog'));
  fireEvent.click(dialog.getByRole('button', { name: 'Discard' }));
  await waitFor(() => expect(field).toHaveValue('Saved report'));
  expect(localStorage.getItem(`journal-draft:report:${THIS_WEEK}`)).toBeNull();
});

// Holds the answer to the save until the test opens it.
function holdSave() {
  const answer = gate();
  const fetchMock = vi.mocked(fetch);
  const working = fetchMock.getMockImplementation() as typeof fetch;
  fetchMock.mockImplementation(async (path, init) => {
    if (init?.method === 'PUT') await answer.promise;
    return working(path, init);
  });
  return answer;
}

test('text typed while a save runs stays and is shown as unsaved (#431)', async () => {
  const api = fakeApi();
  const answer = holdSave();
  openAt(`/book-report/${THIS_WEEK}`);
  const field = await editor();
  fireEvent.change(screen.getByLabelText('Book title'), { target: { value: ' Human Acts ' } });
  fireEvent.change(field, { target: { value: 'First.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByLabelText('Saving');
  fireEvent.change(field, { target: { value: 'First. Second.' } });
  answer.open();
  expect(await screen.findByText('Saved')).toBeInTheDocument();
  expect(field).toHaveValue('First. Second.');
  expect(screen.getByLabelText('Book title')).toHaveValue('Human Acts');
  expect(screen.getByText(/^Unsaved changes/)).toBeInTheDocument();
  expect(api.reports.get(THIS_WEEK)?.body).toBe('First.');
});

test('a save that ends after the page was left leaves no stored text behind (#431)', async () => {
  const api = fakeApi();
  const answer = holdSave();
  openAt(`/book-report/${THIS_WEEK}`);
  fireEvent.change(await editor(), { target: { value: 'Report' } });
  fireEvent.change(screen.getByLabelText('Book title'), { target: { value: 'Title' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save' }));
  await screen.findByLabelText('Saving');
  fireEvent.click(screen.getByRole('link', { name: 'Previous week' }));
  expect(localStorage.getItem(`journal-draft:report:${THIS_WEEK}`)).not.toBeNull();
  answer.open();
  await waitFor(() => expect(api.reports.has(THIS_WEEK)).toBe(true));
  await waitFor(() => expect(localStorage.getItem(`journal-draft:report:${THIS_WEEK}`)).toBeNull());
});
