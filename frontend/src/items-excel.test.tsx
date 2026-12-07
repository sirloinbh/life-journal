import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { allowSelect, gate, json, openAt } from './test/app';
import { at } from './test/at';
import { fakeItemsApi } from './test/items-api';
import { findLive } from './test/live';

// The Excel buttons on the bucket list (#263): downloads, the import with its result summary, the rows to fix,
// and the busy state.

let saved: { name: string; blob: Blob }[] = [];
let blobs = new Map<string, Blob>();
let asked: { path: string; method: string; body: unknown; type: string | null }[] = [];

beforeEach(() => {
  allowSelect();
  saved = [];
  blobs = new Map();
  asked = [];
  let next = 0;
  URL.createObjectURL = (blob: Blob) => {
    const url = `blob:test/${next++}`;
    blobs.set(url, blob);
    return url;
  };
  URL.revokeObjectURL = (url: string) => void blobs.delete(url);
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    saved.push({ name: this.download, blob: blobs.get(this.href)! });
  });
});

afterEach(() => vi.restoreAllMocks());

/** The items API plus the three Excel routes; `importAnswer` answers the import. */
function fakeApi(importAnswer: () => Response | Promise<Response> = () => json({})) {
  fakeItemsApi([{ title: '데미안' }]);
  const items = globalThis.fetch;
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string, init: RequestInit = {}) => {
      if (path === '/api/items/export.xlsx' || path === '/api/items/template.xlsx') {
        asked.push({ path, method: 'GET', body: null, type: null });
        const name = path.includes('template')
          ? 'life-journal-items-template.xlsx'
          : 'life-journal-items-2026-10-31.xlsx';
        return new Response('xlsx bytes', {
          headers: {
            'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            'Content-Disposition': `attachment; filename="${name}"`,
          },
        });
      }
      if (path === '/api/items/import') {
        asked.push({
          path,
          method: init.method ?? 'GET',
          body: init.body,
          type: new Headers(init.headers).get('content-type'),
        });
        return importAnswer();
      }
      return items(path, init);
    }),
  );
}

// The page has its own status line, so messages are looked up in the Excel section.
const excel = () => screen.getByRole('region', { name: 'Excel' });

const choose = (name: string, bytes = 'workbook') =>
  fireEvent.change(screen.getByLabelText('Excel file to import'), {
    target: { files: [new File([bytes], name)] },
  });

test('Export Excel and Template save the dated files from the server', async () => {
  fakeApi();
  openAt('/bucket-list/reading');
  fireEvent.click(await screen.findByRole('button', { name: 'Export Excel' }));
  expect(await findLive('status', excel())).toHaveTextContent(
    'Downloaded life-journal-items-2026-10-31.xlsx',
  );
  fireEvent.click(screen.getByRole('button', { name: 'Template' }));
  await waitFor(() => expect(saved).toHaveLength(2));
  expect(saved.map(({ name }) => name)).toEqual([
    'life-journal-items-2026-10-31.xlsx',
    'life-journal-items-template.xlsx',
  ]);
  expect(asked.map(({ path }) => path)).toEqual([
    '/api/items/export.xlsx',
    '/api/items/template.xlsx',
  ]);
});

test('a failed download shows the server message', async () => {
  fakeApi();
  const original = globalThis.fetch;
  vi.stubGlobal('fetch', (path: string, init?: RequestInit) =>
    path === '/api/items/export.xlsx'
      ? Promise.resolve(json({ error: 'Sign in again' }, 401))
      : original(path, init),
  );
  openAt('/bucket-list/reading');
  fireEvent.click(await screen.findByRole('button', { name: 'Export Excel' }));
  expect(await findLive('alert', excel())).toHaveTextContent('Sign in again');
  expect(saved).toEqual([]);
});

test('an import sends the file as it is and shows how many items were added and skipped', async () => {
  fakeApi(() => json({ added: 3, skipped: 2, byCategory: { reading: 3 } }));
  openAt('/bucket-list/reading');
  await screen.findByRole('button', { name: 'Import Excel' });
  choose('my-list.xlsx');
  expect(await findLive('status', excel())).toHaveTextContent(
    'Imported 3 items from my-list.xlsx; skipped 2 rows that are already in the list.',
  );
  expect(asked).toHaveLength(1);
  expect(at(asked, 0).method).toBe('POST');
  expect(at(asked, 0).type).toBe(
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  );
  expect(at(asked, 0).body).toBeInstanceOf(File);
});

test('one added item and no skipped rows read naturally', async () => {
  fakeApi(() => json({ added: 1, skipped: 0, byCategory: { reading: 1 } }));
  openAt('/bucket-list/reading');
  await screen.findByRole('button', { name: 'Import Excel' });
  choose('one.xlsx');
  expect(await findLive('status', excel())).toHaveTextContent('Imported 1 item from one.xlsx.');
});

test('a refused import lists the rows to fix by sheet and row', async () => {
  fakeApi(() =>
    json(
      {
        error:
          'Nothing was imported. Reading, row 3: Cost must be a whole number of won, 0 or more',
        errors: [
          { sheet: 'Reading', row: 3, message: 'Cost must be a whole number of won, 0 or more' },
          { sheet: 'Travel', row: 2, message: 'Completed items need a completed date' },
        ],
      },
      400,
    ),
  );
  openAt('/bucket-list/reading');
  await screen.findByRole('button', { name: 'Import Excel' });
  choose('bad.xlsx');
  expect(await findLive('alert', excel())).toHaveTextContent('Nothing was imported');
  const list = await screen.findByRole('list', { name: 'Rows to fix' });
  expect(list).toHaveTextContent('Reading, row 3: Cost must be a whole number of won, 0 or more');
  expect(list).toHaveTextContent('Travel, row 2: Completed items need a completed date');
});

test('a refusal without rows shows the server message, and the next import clears the old rows', async () => {
  let answer = () => json({ error: 'The file is not a valid .xlsx workbook' }, 400);
  fakeApi(() => answer());
  openAt('/bucket-list/reading');
  await screen.findByRole('button', { name: 'Import Excel' });
  choose('text.xlsx');
  expect(await findLive('alert', excel())).toHaveTextContent(
    'The file is not a valid .xlsx workbook',
  );
  expect(screen.queryByRole('list', { name: 'Rows to fix' })).toBeNull();
  answer = () => json({ added: 1, skipped: 0, byCategory: {} });
  choose('good.xlsx');
  expect(await findLive('status', excel())).toHaveTextContent('Imported 1 item');
});

test('a file over 5 MB is refused before it is sent', async () => {
  fakeApi();
  openAt('/bucket-list/reading');
  await screen.findByRole('button', { name: 'Import Excel' });
  fireEvent.change(screen.getByLabelText('Excel file to import'), {
    target: { files: [new File([new Uint8Array(5 * 1024 * 1024 + 1)], 'big.xlsx')] },
  });
  expect(await findLive('alert', excel())).toHaveTextContent('The file is larger than 5 MB');
  expect(asked).toEqual([]);
});

test('while an import runs the button says so and more clicks start nothing', async () => {
  const wait = gate();
  fakeApi(async () => {
    await wait.promise;
    return json({ added: 1, skipped: 0, byCategory: {} });
  });
  openAt('/bucket-list/reading');
  await screen.findByRole('button', { name: 'Import Excel' });
  choose('slow.xlsx');
  const busy = await screen.findByRole('button', { name: 'Importing…' });
  expect(busy).toHaveAttribute('aria-disabled', 'true');
  fireEvent.click(screen.getByRole('button', { name: 'Export Excel' }));
  expect(asked.map(({ path }) => path)).toEqual(['/api/items/import']);
  act(() => wait.open());
  expect(await findLive('status', excel())).toHaveTextContent('Imported 1 item');
  expect(screen.getByRole('button', { name: 'Import Excel' })).not.toHaveAttribute('aria-disabled');
});
