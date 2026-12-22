import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeAll, expect, test, vi } from 'vitest';

import type { Item } from './items';
import { allowSelect, gate, json, openAt } from './test/app';
import { at } from './test/at';
import { itemRow } from './test/items-api';
import { findLive, queryLive } from './test/live';
import { sidebarMenu } from './test/menu';

beforeAll(allowSelect);

const row = (id: number, fields: Partial<Item>) => itemRow(id, { title: `Item ${id}`, ...fields });

// Answers with `answer(search)`, and keeps every list address it was asked for.
const NO_NAMES = { tags: [], companions: [] };

function fakeApi(
  answer: (search: string) => Response | Promise<Response>,
  names: { tags: string[]; companions: string[] } = NO_NAMES,
) {
  const asked: string[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string) => {
      if (path === '/api/health') return json({ today: '2026-10-31' });
      if (path === '/api/settings')
        return json({
          settings: { timeZone: 'Asia/Seoul', weightUnit: 'kg', currency: 'KRW' },
          saved: true,
        });
      // #237: the names the tag and companion filters pick from.
      if (path === '/api/items/names') return json(names);
      const search = path.split('?')[1] ?? '';
      asked.push(search);
      return answer(search);
    }),
  );
  return asked;
}

const rows = () => within(screen.getByRole('region', { name: 'Items table' })).getAllByRole('row');

async function choose(label: string, option: string) {
  fireEvent.click(screen.getByRole('combobox', { name: label }));
  fireEvent.click(await screen.findByRole('option', { name: option }));
}

test('the main menu opens the table, which shows every column', async () => {
  fakeApi(() =>
    json({
      items: [
        row(1, {
          title: '라 보엠',
          category: 'stage',
          status: 'done',
          costKrw: 150000,
          plannedDate: '2026-09-01',
          completedDate: '2026-09-02',
          rating: 4.5,
        }),
      ],
    }),
  );
  openAt('/');
  const menu = sidebarMenu();
  fireEvent.click(within(menu).getByRole('link', { name: 'Table view' }));
  expect(await screen.findByRole('link', { name: '라 보엠' })).toHaveAttribute(
    'href',
    '/bucket-list/stage#item-1',
  );
  const cells = within(at(rows(), 1))
    .getAllByRole('cell')
    .map((cell) => cell.textContent);
  expect(cells).toEqual([
    '라 보엠',
    'Stage',
    'Done',
    '₩150,000',
    'Sep 1, 2026',
    'Sep 2, 2026',
    '4.5',
  ]);
});

test('changing a filter asks the server again and refreshes the table', async () => {
  const asked = fakeApi((search) =>
    json({
      items: search.includes('category=travel') ? [row(2, { title: '교토' })] : [row(1, {})],
    }),
  );
  openAt('/table');
  await screen.findByRole('link', { name: 'Item 1' });
  await choose('Category', 'Travel');
  expect(await screen.findByRole('link', { name: '교토' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Item 1' })).toBeNull();
  expect(asked.at(-1)).toBe('category=travel');
  expect(window.location.search).toBe('?category=travel');

  await choose('Category', 'All');
  await screen.findByRole('link', { name: 'Item 1' });
  expect(window.location.search).toBe('');
});

test('the coffee category is a table filter and names its rows', async () => {
  const asked = fakeApi((search) =>
    json({
      items: search.includes('category=coffee')
        ? [row(3, { category: 'coffee', title: '케냐 AA' })]
        : [row(1, {})],
    }),
  );
  openAt('/table');
  await screen.findByRole('link', { name: 'Item 1' });
  await choose('Category', 'Coffee');
  const link = await screen.findByRole('link', { name: '케냐 AA' });
  expect(link).toHaveAttribute('href', '/bucket-list/coffee#item-3');
  expect(link.closest('tr')).toHaveTextContent('Coffee');
  expect(asked.at(-1)).toBe('category=coffee');
});

test('filters in the address are used, shown, and kept', async () => {
  const search =
    'q=%ED%97%A4%EC%84%B8&status=done&from=2026-01-01&to=2026-12-31&costMin=1000&costMax=2000';
  const asked = fakeApi(() => json({ items: [] }));
  openAt(`/table?${search}`);
  expect(await screen.findByText('No items match the filters')).toBeInTheDocument();
  expect(asked).toEqual([search]);
  expect(screen.getByLabelText('Search (title, category details)')).toHaveValue('헤세');
  expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent('Done');
  expect(screen.getByLabelText('Period start')).toHaveValue('2026-01-01');
  expect(screen.getByLabelText('Period end')).toHaveValue('2026-12-31');
  expect(screen.getByLabelText('Minimum cost (KRW)')).toHaveValue('1000');
  expect(screen.getByLabelText('Maximum cost (KRW)')).toHaveValue('2000');
});

test('text filters apply on Enter or leaving the field, not while typing', async () => {
  const asked = fakeApi(() => json({ items: [] }));
  openAt('/table');
  await screen.findByText('No items match the filters');
  const field = screen.getByLabelText('Search (title, category details)');
  fireEvent.change(field, { target: { value: ' 헤세 ' } });
  expect(asked).toEqual(['']);
  fireEvent.keyDown(field, { key: 'Enter' });
  await waitFor(() => expect(window.location.search).toBe('?q=%ED%97%A4%EC%84%B8'));

  const cost = screen.getByLabelText('Minimum cost (KRW)');
  fireEvent.change(cost, { target: { value: '1000' } });
  fireEvent.blur(cost);
  await waitFor(() =>
    expect(new URLSearchParams(window.location.search).get('costMin')).toBe('1000'),
  );
  await waitFor(() => expect(asked.at(-1)).toContain('costMin=1000'));
});

test('a date filter applies on leaving the field, not while it is typed', async () => {
  const asked = fakeApi(() => json({ items: [] }));
  openAt('/table');
  await screen.findByText('No items match the filters');
  const field = screen.getByLabelText('Period end');
  fireEvent.change(field, { target: { value: '2026-03-02' } });
  fireEvent.change(field, { target: { value: '2026-03-28' } });
  expect(asked).toEqual(['']);
  fireEvent.blur(field);
  await waitFor(() => expect(asked.at(-1)).toBe('to=2026-03-28'));
  expect(asked).toHaveLength(2);
});

// A half-typed date cannot be typed in jsdom; filter-field.test.ts covers it through the helpers
// this field uses (#154). Here a typed but not applied date is emptied by clearing the conditions.
test('clearing the conditions empties a date that was typed but not applied', async () => {
  const asked = fakeApi(() => json({ items: [] }));
  openAt('/table?to=2026-03-28&status=done');
  await screen.findByText('No items match the filters');
  const field = screen.getByLabelText<HTMLInputElement>('Period end');
  fireEvent.change(field, { target: { value: '2026-04-01' } });
  expect(asked).toEqual(['to=2026-03-28&status=done']);
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  await waitFor(() => expect(window.location.search).toBe(''));
  await waitFor(() => expect(field).toHaveValue(''));
  await waitFor(() => expect(asked.at(-1)).toBe(''));
});

test('leaving a field and pressing a header before a render keeps both changes', async () => {
  const asked = fakeApi(() => json({ items: [row(1, { title: 'e' })] }));
  openAt('/table');
  await screen.findByRole('link', { name: 'e' });
  const field = screen.getByLabelText('Search (title, category details)');
  fireEvent.change(field, { target: { value: 'e' } });
  act(() => {
    fireEvent.blur(field);
    fireEvent.click(screen.getByRole('button', { name: 'Title' }));
  });
  await waitFor(() => expect(asked.at(-1)).toBe('q=e&sort=title&order=asc'));
  expect(window.location.search).toBe('?q=e&sort=title&order=asc');
});

test('the retry button stays on screen and keeps the focus while retrying', async () => {
  let release: (response: Response) => void = () => {};
  const held = new Promise<Response>((resolve) => {
    release = resolve;
  });
  let first = true;
  fakeApi(() => {
    if (first) {
      first = false;
      return json({ error: 'A server error occurred' }, 500);
    }
    return held;
  });
  openAt('/table');
  const button = await screen.findByRole('button', { name: 'Try again' });
  button.focus();
  fireEvent.click(button);
  await waitFor(() => expect(button).toHaveAttribute('aria-busy', 'true'));
  expect(button).toBeInTheDocument();
  expect(document.activeElement).toBe(button);
  release(json({ items: [row(1, {})] }));
  expect(await screen.findByRole('link', { name: 'Item 1' })).toBeInTheDocument();
});

test('applying a filter keeps the focus in its field', async () => {
  fakeApi(() => json({ items: [] }));
  openAt('/table');
  await screen.findByText('No items match the filters');
  const field = screen.getByLabelText('Search (title, category details)');
  field.focus();
  fireEvent.change(field, { target: { value: '헤세' } });
  fireEvent.keyDown(field, { key: 'Enter' });
  await waitFor(() => expect(window.location.search).toContain('q='));
  expect(screen.getByLabelText('Search (title, category details)')).toBe(field);
  expect(document.activeElement).toBe(field);
});

test('a search for the word "any" is a normal search', async () => {
  const asked = fakeApi(() => json({ items: [] }));
  openAt('/table');
  await screen.findByText('No items match the filters');
  const field = screen.getByLabelText('Search (title, category details)');
  fireEvent.change(field, { target: { value: 'any' } });
  fireEvent.keyDown(field, { key: 'Enter' });
  await waitFor(() => expect(asked.at(-1)).toBe('q=any'));
});

test('clearing a field removes its condition', async () => {
  const asked = fakeApi(() => json({ items: [] }));
  openAt('/table?q=abc&costMin=5');
  await screen.findByText('No items match the filters');
  const field = screen.getByLabelText('Search (title, category details)');
  fireEvent.change(field, { target: { value: '' } });
  fireEvent.blur(field);
  await waitFor(() => expect(asked.at(-1)).toBe('costMin=5'));
});

test('a failure can be retried with the same conditions, without an empty notice', async () => {
  let online = false;
  const asked = fakeApi(() =>
    online ? json({ items: [row(1, {})] }) : json({ error: 'A server error occurred' }, 500),
  );
  openAt('/table?status=done');
  expect(await findLive('alert')).toHaveTextContent('A server error occurred');
  expect(screen.queryByText('No items match the filters')).toBeNull();
  online = true;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('link', { name: 'Item 1' })).toBeInTheDocument();
  expect(asked).toEqual(['status=done', 'status=done']);
  expect(queryLive('alert')).toBeNull();
});

test('the empty notice waits for the answer', async () => {
  let release: (response: Response) => void = () => {};
  const held = new Promise<Response>((resolve) => {
    release = resolve;
  });
  fakeApi((search) => (search ? json({ items: [] }) : held));
  openAt('/table?q=zzzz');
  await screen.findByText('No items match the filters');
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  await waitFor(() => expect(screen.queryByText('No items match the filters')).toBeNull());
  expect(document.activeElement).toBe(screen.getByLabelText('Search (title, category details)'));
  release(json({ items: [row(1, {})] }));
  expect(await screen.findByRole('link', { name: 'Item 1' })).toBeInTheDocument();
});

test('going back restores the conditions in the fields', async () => {
  fakeApi(() => json({ items: [] }));
  openAt('/table?q=abc');
  await screen.findByText('No items match the filters');
  const field = screen.getByLabelText('Search (title, category details)');
  expect(field).toHaveValue('abc');
  await act(async () => {
    window.history.pushState(null, '', '/table?q=xyz');
    window.dispatchEvent(new PopStateEvent('popstate'));
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(field).toHaveValue('xyz');
});

test('a column header sorts, and sorts the other way the second time', async () => {
  const asked = fakeApi(() => json({ items: [row(1, {})] }));
  openAt('/table');
  await screen.findByRole('link', { name: 'Item 1' });
  fireEvent.click(screen.getByRole('button', { name: 'Cost' }));
  await waitFor(() => expect(asked.at(-1)).toBe('sort=costKrw&order=asc'));
  expect(await screen.findByRole('columnheader', { name: /Cost/ })).toHaveAttribute(
    'aria-sort',
    'ascending',
  );
  fireEvent.click(screen.getByRole('button', { name: /Cost/ }));
  await waitFor(() => expect(asked.at(-1)).toBe('sort=costKrw&order=desc'));
  await waitFor(() =>
    expect(screen.getByRole('columnheader', { name: /Cost/ })).toHaveAttribute(
      'aria-sort',
      'descending',
    ),
  );
});

test('a server validation error is shown in Korean and the last rows stay', async () => {
  fakeApi((search) =>
    search.includes('costMin')
      ? json({ error: 'Minimum cost must be a whole number from 0 to 2147483647' }, 400)
      : json({ items: [row(1, {})] }),
  );
  openAt('/table');
  await screen.findByRole('link', { name: 'Item 1' });
  const cost = screen.getByLabelText('Minimum cost (KRW)');
  fireEvent.change(cost, { target: { value: 'expensive' } });
  fireEvent.blur(cost);
  expect(await findLive('alert')).toHaveTextContent(
    'Minimum cost must be a whole number from 0 to 2147483647',
  );
  expect(screen.getByRole('link', { name: 'Item 1' })).toBeInTheDocument();
});

test('clearing the conditions empties the address and the fields', async () => {
  fakeApi(() => json({ items: [row(1, {})] }));
  openAt('/table?q=abc&status=done');
  await screen.findByRole('link', { name: 'Item 1' });
  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  await waitFor(() => expect(window.location.search).toBe(''));
  expect(screen.getByLabelText('Search (title, category details)')).toHaveValue('');
  expect(screen.getByRole('combobox', { name: 'Status' })).toHaveTextContent('All');
  expect(screen.queryByRole('button', { name: 'Clear filters' })).toBeNull();
});

test('a slow answer for an old filter cannot replace the current one', async () => {
  let release: (response: Response) => void = () => {};
  const held = new Promise<Response>((resolve) => {
    release = resolve;
  });
  fakeApi((search) =>
    search === 'status=done' ? held : json({ items: [row(2, { title: 'Current filters' })] }),
  );
  openAt('/table?status=done');
  await choose('Status', 'Want to do');
  expect(await screen.findByRole('link', { name: 'Current filters' })).toBeInTheDocument();
  await act(async () => {
    release(json({ items: [row(1, { title: 'Old filters' })] }));
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(screen.getByRole('link', { name: 'Current filters' })).toBeInTheDocument();
  expect(screen.queryByRole('link', { name: 'Old filters' })).toBeNull();
});

test('an item title opens that item on the bucket list, scrolled to and focused', async () => {
  fakeApi(() =>
    json({ items: [row(1, {}), row(2, { title: '데미안' }), row(3, { category: 'coffee' })] }),
  );
  const scrolled: Element[] = [];
  const scroll = vi.spyOn(Element.prototype, 'scrollIntoView').mockImplementation(function (
    this: Element,
  ) {
    scrolled.push(this);
  });
  openAt('/table');
  const link = await screen.findByRole('link', { name: '데미안' });
  expect(link).toHaveAttribute('href', '/bucket-list/reading#item-2');
  fireEvent.click(link);
  const item = (await screen.findByRole('heading', { name: /데미안/ })).closest('li');
  await waitFor(() => expect(document.activeElement).toBe(item));
  // The chosen category tab also scrolls into view (#334); the item itself scrolls once.
  expect(scrolled.filter((element) => element === item)).toEqual([item]);
  expect(window.location.pathname + window.location.hash).toBe('/bucket-list/reading#item-2');
  scroll.mockRestore();
});

test('the count reads 1 item, and more than one as items', async () => {
  fakeApi((search) =>
    json({ items: search.includes('status=done') ? [row(1, {})] : [row(1, {}), row(2, {})] }),
  );
  openAt('/table');
  expect(await screen.findByText('2 items')).toHaveAttribute('role', 'status');
  await choose('Status', 'Done');
  expect(await screen.findByText('1 item')).toHaveAttribute('role', 'status');
});

// #144: the API answers pages of `{ items, nextOffset, total }`.
const page = (ids: number[], nextOffset: number | null, total: number) =>
  json({ items: ids.map((id) => row(id, {})), nextOffset, total });

test('"Load more" appends the next page and the count keeps the total', async () => {
  const asked = fakeApi((search) =>
    search.includes('offset=2') ? page([3], null, 3) : page([1, 2], 2, 3),
  );
  openAt('/table?status=wishlist');
  expect(await screen.findByText('3 items · showing 2')).toHaveAttribute('role', 'status');
  expect(rows()).toHaveLength(3);
  fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
  expect(await screen.findByText('3 items')).toHaveAttribute('role', 'status');
  expect(rows()).toHaveLength(4);
  expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
  expect(asked).toEqual(['status=wishlist', 'status=wishlist&offset=2']);
});

test('a failed "Load more" shows the error and can be tried again', async () => {
  let failMore = true;
  fakeApi((search) => {
    if (!search.includes('offset=2')) return page([1, 2], 2, 3);
    return failMore ? json({ error: 'A server error occurred' }, 500) : page([3], null, 3);
  });
  openAt('/table');
  fireEvent.click(await screen.findByRole('button', { name: 'Load more' }));
  expect(await screen.findByText('A server error occurred')).toBeInTheDocument();
  expect(rows()).toHaveLength(3);
  failMore = false;
  fireEvent.click(screen.getByRole('button', { name: 'Load more' }));
  expect(await screen.findByText('3 items')).toHaveAttribute('role', 'status');
  expect(rows()).toHaveLength(4);
  expect(screen.queryByText('A server error occurred')).not.toBeInTheDocument();
});

test('a page that arrives after the filters changed is not appended', async () => {
  let release = () => {};
  const held = new Promise<void>((resolve) => (release = resolve));
  fakeApi(async (search) => {
    if (search.includes('status=done')) return page([7], null, 1);
    if (search.includes('offset=2')) {
      await held;
      return page([3], null, 3);
    }
    return page([1, 2], 2, 3);
  });
  openAt('/table');
  fireEvent.click(await screen.findByRole('button', { name: 'Load more' }));
  await choose('Status', 'Done');
  expect(await screen.findByText('1 item')).toHaveAttribute('role', 'status');
  await act(async () => {
    release();
    await held;
  });
  expect(rows()).toHaveLength(2);
  expect(screen.getByText('1 item')).toHaveAttribute('role', 'status');
});

test('after a failed refresh the old rows offer no "Load more" of the new filters', async () => {
  const asked = fakeApi((search) =>
    search.includes('status=done')
      ? json({ error: 'A server error occurred' }, 500)
      : page([1, 2], 2, 3),
  );
  openAt('/table');
  await screen.findByRole('button', { name: 'Load more' });
  await choose('Status', 'Done');
  expect(await screen.findByText('A server error occurred')).toBeInTheDocument();
  expect(rows()).toHaveLength(3);
  expect(screen.queryByRole('button', { name: 'Load more' })).not.toBeInTheDocument();
  expect(asked.some((search) => search.includes('offset='))).toBe(false);
});

test('"Load more" replaces an offset that is already in the address', async () => {
  const asked = fakeApi((search) =>
    search.includes('offset=4') ? page([5], null, 5) : page([3, 4], 4, 5),
  );
  openAt('/table?offset=2');
  fireEvent.click(await screen.findByRole('button', { name: 'Load more' }));
  expect(await screen.findByText('5 items · showing 3')).toHaveAttribute('role', 'status');
  expect(asked).toEqual(['offset=2', 'offset=4']);
});

test('leaving the table cancels a list request still on its way (#158)', async () => {
  const signals: AbortSignal[] = [];
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init?: RequestInit) => {
      if (path === '/api/health') return Promise.resolve(json({ today: '2026-10-31' }));
      if (path === '/api/settings')
        return Promise.resolve(
          json({
            settings: { timeZone: 'Asia/Seoul', weightUnit: 'kg', currency: 'KRW' },
            saved: true,
          }),
        );
      if (path === '/api/items/names') return Promise.resolve(json({ tags: [], companions: [] }));
      if (init?.signal) signals.push(init.signal);
      // Never answers; only a cancel ends it.
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () =>
          reject(new DOMException('aborted', 'AbortError')),
        );
      });
    }),
  );
  openAt('/table');
  await waitFor(() => expect(signals).toHaveLength(1));
  expect(signals[0]?.aborted).toBe(false);
  const menu = sidebarMenu();
  fireEvent.click(within(menu).getByRole('link', { name: 'Dashboard' }));
  await waitFor(() => expect(signals[0]?.aborted).toBe(true));
});

test('a refresh in the background keeps the count and "Load more" with the focus (#158)', async () => {
  let held: Promise<void> | null = null;
  const asked = fakeApi(async (search) => {
    if (held) await held;
    return search.includes('offset=2') ? page([3], null, 3) : page([1, 2], 2, 3);
  });
  const client = openAt('/table');
  const more = await screen.findByRole('button', { name: 'Load more' });
  more.focus();
  const hold = gate();
  held = hold.promise;
  act(() => {
    void client.refetchQueries();
  });
  await waitFor(() => expect(asked).toHaveLength(2));
  expect(screen.getByText('3 items · showing 2')).toBeInTheDocument();
  expect(more).toBeInTheDocument();
  expect(more).toHaveFocus();
  await act(async () => {
    hold.open();
    await hold.promise;
  });
  expect(screen.getByRole('button', { name: 'Load more' })).toHaveFocus();
});

test('a tag filter shows only the matching rows and stays in the address with the others (#216)', async () => {
  const asked = fakeApi(
    (search) => {
      const params = new URLSearchParams(search);
      const items = [
        row(1, { title: '교토', category: 'travel', tags: ['With family'], companions: ['엄마'] }),
        row(2, { title: '데미안', tags: ['birthday'] }),
        row(3, { title: '샤블리', category: 'drink', tags: ['with family'] }),
      ];
      const has = (names: string[], name: string | null) =>
        name === null || names.some((value) => value.toLowerCase() === name.toLowerCase());
      return json({
        items: items.filter(
          (item) =>
            has(item.tags, params.get('tag')) &&
            has(item.companions, params.get('companion')) &&
            (!params.get('category') || item.category === params.get('category')),
        ),
      });
    },
    { tags: ['With family', 'birthday'], companions: ['엄마', '아빠'] },
  );
  openAt('/table');
  await screen.findByRole('link', { name: '데미안' });

  // The filters are pickers of the names already used; nothing is typed.
  expect(screen.queryByRole('textbox', { name: 'Tag' })).toBeNull();
  await choose('Tag', 'With family');
  await waitFor(() => expect(screen.queryByRole('link', { name: '데미안' })).toBeNull());
  const titles = () =>
    rows()
      .slice(1)
      .map((tableRow) => within(tableRow).getByRole('link').textContent);
  expect(titles()).toEqual(['교토', '샤블리']);
  expect(window.location.search).toBe('?tag=With+family');

  await choose('Category', 'Travel');
  await waitFor(() => expect(titles()).toEqual(['교토']));
  expect(asked.at(-1)).toBe('tag=With+family&category=travel');

  await choose('Companion', '아빠');
  expect(await screen.findByText('No items match the filters')).toBeInTheDocument();
  expect(new URLSearchParams(window.location.search).get('companion')).toBe('아빠');

  fireEvent.click(screen.getByRole('button', { name: 'Clear filters' }));
  await screen.findByRole('link', { name: '데미안' });
  expect(screen.getByRole('combobox', { name: 'Tag' })).toHaveTextContent('All');
  expect(screen.getByRole('combobox', { name: 'Companion' })).toHaveTextContent('All');
});

test('tag and companion filters in the address are used and shown (#216)', async () => {
  const asked = fakeApi(() => json({ items: [] }), { tags: ['birthday'], companions: [] });
  openAt('/table?tag=birthday&companion=%EC%97%84%EB%A7%88');
  expect(await screen.findByText('No items match the filters')).toBeInTheDocument();
  expect(asked).toEqual(['tag=birthday&companion=%EC%97%84%EB%A7%88']);
  expect(screen.getByRole('combobox', { name: 'Tag' })).toHaveTextContent('birthday');
  // A name only the address has stays on the list so the field can show it.
  expect(screen.getByRole('combobox', { name: 'Companion' })).toHaveTextContent('엄마');
});
