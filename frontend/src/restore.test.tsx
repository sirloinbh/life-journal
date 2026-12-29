import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import type { ExportTableName } from '../../shared/contract';
import {
  describeCounts,
  describeMissing,
  MAX_RESTORE_BYTES,
  summarizeExport,
} from './restore-file';
import { json, openAt } from './test/app';
import { dialogClosed, openDialog } from './test/dialog';
import { findLive, queryLive } from './test/live';

const exportBody = {
  format: 'life-journal-export',
  version: 1,
  exportedAt: '2026-11-26T09:05:01.123+09:00',
  tables: {
    items: [{ id: 1 }, { id: 2 }],
    learned_terms: [{ term_id: 'wine-tannin' }],
  },
};

const rows = (count: number) => Array.from({ length: count }, (_, index) => ({ id: index + 1 }));
const fullBody = {
  ...exportBody,
  tables: {
    ...exportBody.tables,
    item_quotes: rows(1),
    item_logs: rows(2),
    item_photos: rows(3),
    book_reports: rows(2),
    essays: rows(2),
    audit_log: rows(3),
  } satisfies Record<ExportTableName, unknown[]>,
  level: { version: 1, tables: { goal_settings: rows(1), goal_metrics: rows(1), sub_goals: [] } },
};

function fakeApi(
  answer: () => Response = () =>
    json({
      restored: { items: 2, item_quotes: 0, item_logs: 0, learned_terms: 1, audit_log: 0 },
    }),
) {
  const sent: { path: string; method: string; body: unknown }[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init: { method?: string; body?: string } = {}) => {
      if (path === '/api/health') return Promise.resolve(json({ today: '2026-11-26' }));
      if (path === '/api/settings')
        return Promise.resolve(
          json({
            settings: { timeZone: 'Asia/Seoul', weightUnit: 'kg', currency: 'KRW' },
            saved: true,
          }),
        );
      sent.push({
        path,
        method: init.method ?? 'GET',
        body: init.body === undefined ? undefined : JSON.parse(init.body),
      });
      return Promise.resolve(answer());
    }),
  );
  return sent;
}

const restoreCard = () =>
  screen
    // hidden: true, because an open dialog hides the rest of the page from the accessibility tree.
    .getByRole('heading', { level: 2, name: 'Restore records', hidden: true })
    .closest<HTMLElement>('[data-slot="card"]')!;

async function chooseFile(content: string, name = 'life-journal-2026-11-26.json') {
  const input = await screen.findByLabelText('Export file (JSON)');
  fireEvent.change(input, { target: { files: [new File([content], name)] } });
  return input;
}

test('a chosen export shows its counts and is restored after the confirmation', async () => {
  const sent = fakeApi();
  openAt('/settings');
  const input = await chooseFile(JSON.stringify(exportBody));
  expect(
    await within(restoreCard()).findByText(
      'life-journal-2026-11-26.json, made 2026-11-26 09:05, holds 2 items and 1 learned term.',
    ),
  ).toBeInTheDocument();
  expect(sent).toEqual([]);

  const dialog = await openDialog('Restore from this file');
  expect(dialog.getByText('Replace all records?')).toBeInTheDocument();
  expect(
    dialog.getByText(/replaced by the 2 items and 1 learned term in life-journal-2026-11-26\.json/),
  ).toBeInTheDocument();
  fireEvent.click(dialog.getByRole('button', { name: 'Replace all records' }));
  expect(await findLive('status', restoreCard())).toHaveTextContent(
    'Restored 2 items and 1 learned term from life-journal-2026-11-26.json.',
  );
  await dialogClosed();
  expect(sent).toEqual([{ path: '/api/restore', method: 'POST', body: exportBody }]);
  // The file is cleared, so a second click cannot restore it again by mistake.
  expect(screen.queryByRole('button', { name: 'Restore from this file' })).toBeNull();
  expect(input).toHaveValue('');
});

test('cancelling the confirmation sends nothing', async () => {
  const sent = fakeApi();
  openAt('/settings');
  await chooseFile(JSON.stringify(exportBody));
  const dialog = await openDialog('Restore from this file');
  fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }));
  await dialogClosed();
  expect(sent).toEqual([]);
  expect(screen.getByRole('button', { name: 'Restore from this file' })).toBeInTheDocument();
});

test('a file the server refuses shows its message in the card and changes nothing on screen', async () => {
  fakeApi(() =>
    json(
      { error: 'The file was not restored. tables.items.1.title: Title must not be empty' },
      400,
    ),
  );
  openAt('/settings');
  await chooseFile(JSON.stringify(exportBody));
  const dialog = await openDialog('Restore from this file');
  fireEvent.click(dialog.getByRole('button', { name: 'Replace all records' }));
  expect(await findLive('alert', restoreCard())).toHaveTextContent(
    'The file was not restored. tables.items.1.title: Title must not be empty',
  );
  await dialogClosed();
  // The same file can be tried again after fixing the cause on the server side.
  expect(screen.getByRole('button', { name: 'Restore from this file' })).toBeInTheDocument();
});

test.each([
  ['text that is not JSON', 'not json', 'This file is not a JSON export'],
  ['another JSON file', '{"hello": 1}', 'This file is not a life-journal export'],
  ['a newer export version', JSON.stringify({ ...exportBody, version: 2 }), 'version 1 only'],
])('choosing %s says so and offers no restore', async (_name, content, message) => {
  const sent = fakeApi();
  openAt('/settings');
  await chooseFile(content);
  expect(await findLive('alert', restoreCard())).toHaveTextContent(message);
  expect(screen.queryByRole('button', { name: 'Restore from this file' })).toBeNull();
  expect(sent).toEqual([]);
});

test('choosing another file replaces the earlier summary and message', async () => {
  fakeApi();
  openAt('/settings');
  await chooseFile('not json');
  await findLive('alert', restoreCard());
  await chooseFile(JSON.stringify(exportBody), 'second.json');
  await waitFor(() => expect(queryLive('alert', restoreCard())).toBeNull());
  expect(within(restoreCard()).getByText(/^second\.json, made/)).toBeInTheDocument();
});

test('summarizeExport reads the counts and refuses files it cannot restore', () => {
  expect(summarizeExport(JSON.stringify(exportBody))).toMatchObject({
    exportedAt: '2026-11-26 09:05',
    counts: { items: 2, learned_terms: 1 },
    levelRows: undefined,
  });
  expect(summarizeExport(JSON.stringify(fullBody))).toMatchObject({
    counts: {
      items: 2,
      item_quotes: 1,
      item_logs: 2,
      item_photos: 3,
      learned_terms: 1,
      book_reports: 2,
      essays: 2,
      audit_log: 3,
    },
    levelRows: 2,
  });
  expect(summarizeExport(JSON.stringify({ ...exportBody, exportedAt: 7 })).exportedAt).toBe(
    'an unknown time',
  );
  expect(() => summarizeExport(JSON.stringify({ ...exportBody, tables: { items: [] } }))).toThrow(
    'The file has no items or learned terms table',
  );
  expect(() => summarizeExport('[]')).toThrow('not a life-journal export');
  expect(MAX_RESTORE_BYTES).toBe(100 * 1024 * 1024);
});

test('describeCounts always names items and learned terms, and the other kinds only when there are some', () => {
  expect(describeCounts({ items: 2, learned_terms: 1 })).toBe('2 items and 1 learned term');
  expect(describeCounts({ items: 1, item_quotes: 3, item_logs: 0, learned_terms: 0 })).toBe(
    '1 item, 3 quotes, and 0 learned terms',
  );
  expect(describeCounts({ items: 1, item_photos: 1, book_reports: 1, learned_terms: 1 }, 4)).toBe(
    '1 item, 1 photo record, 1 book report, 1 learned term, and Level data',
  );
});

test('describeMissing warns about each kind the file lacks or holds empty', () => {
  const { counts, levelRows } = summarizeExport(JSON.stringify(fullBody));
  expect(describeMissing({ counts, levelRows })).toBe('');
  expect(describeMissing({ counts: { ...counts, essays: 0 }, levelRows: 0 })).toBe(
    'The file has no essays or Level data: any you have now will be deleted.',
  );
});

test('the confirmation and the result name every kind in the file, with book reports, photos and Level data (#451)', async () => {
  fakeApi(() =>
    json({
      restored: {
        level: { restored: true, deleted: 0, added: { goal_settings: 1, goal_metrics: 1 } },
        items: 2,
        item_quotes: 1,
        item_logs: 2,
        item_photos: 3,
        learned_terms: 1,
        audit_log: 3,
        essays: 2,
        book_reports: 2,
      },
    }),
  );
  openAt('/settings');
  await chooseFile(JSON.stringify(fullBody));
  const all =
    '2 items, 1 quote, 2 tastings or visits, 3 photo records, 2 book reports, 2 essays, 1 learned term, 3 history entries, and Level data';
  const dialog = await openDialog('Restore from this file');
  expect(dialog.getByText(new RegExp(`replaced by the ${all} in`))).toBeInTheDocument();
  expect(dialog.queryByText(/will be deleted/)).toBeNull();
  fireEvent.click(dialog.getByRole('button', { name: 'Replace all records' }));
  expect(await findLive('status', restoreCard())).toHaveTextContent(`Restored ${all} from`);
});

test('a file from before the book reports warns that the current ones will be deleted (#451)', async () => {
  fakeApi();
  openAt('/settings');
  await chooseFile(JSON.stringify(exportBody));
  const dialog = await openDialog('Restore from this file');
  expect(
    dialog.getByText(
      /The file has no quotes, tastings or visits, photo records, book reports, essays, or history entries: any you have now will be deleted\. The file has no Level section: your Level data stays as it is\./,
    ),
  ).toBeInTheDocument();
});
