import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeAll, beforeEach, expect, test, vi } from 'vitest';

import { CATEGORIES } from '../../shared/contract';
import type { Item } from './items';
import { allowSelect, gate, json, openAt } from './test/app';
import { at } from './test/at';
import { choose, dialogClosed, openDialog, pressEscape, type } from './test/dialog';
import { fakeItemsApi, itemRow } from './test/items-api';
import { findLive, getLive, queryLive } from './test/live';
import { sidebarMenu } from './test/menu';

const TODAY = '2026-10-31';

beforeAll(allowSelect);

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] });
  vi.setSystemTime(new Date('2026-10-31T03:00:00Z'));
});

const fakeApi = (initial: Partial<Item>[] = []) => fakeItemsApi(initial, TODAY);

/** Lets the Undo toast of a delete run out; needs fake timers. */
const endToast = () =>
  act(() => {
    vi.advanceTimersByTime(7000);
  });

const QUESTION = { name: 'Discard unsaved changes?' };
const question = () => screen.findByRole('dialog', QUESTION);
const keepEditing = async () => {
  fireEvent.click(within(await question()).getByRole('button', { name: 'Keep editing' }));
  await waitFor(() => expect(screen.queryByRole('dialog', QUESTION)).toBeNull());
};

const cases = [
  { tab: 'Reading', key: 'reading', field: 'Author (optional)', detail: { author: '헤세' } },
  {
    tab: 'Movies & TV',
    key: 'screen',
    subtype: ['Movie', 'movie'],
    field: 'Director (optional)',
    detail: { director: '헤세' },
  },
  {
    tab: 'Stage',
    key: 'stage',
    subtype: ['Opera', 'opera'],
    field: 'Venue (optional)',
    detail: { venue: '헤세' },
  },
  {
    tab: 'Drinks',
    key: 'drink',
    subtype: ['Wine', 'wine'],
    field: 'Producer (optional)',
    detail: { producer: '헤세' },
  },
  { tab: 'Travel', key: 'travel', field: 'City (optional)', detail: { city: '헤세' } },
  { tab: 'Coffee', key: 'coffee', field: 'Brew method (optional)', detail: { brewMethod: '헤세' } },
  {
    tab: 'Restaurants',
    key: 'restaurant',
    field: 'Cuisine (optional)',
    detail: { cuisine: '헤세' },
  },
  { tab: 'Things to buy', key: 'shopping', field: 'Brand (optional)', detail: { brand: '헤세' } },
] as const;

for (const { tab, key, field, detail, ...rest } of cases) {
  const subtype = 'subtype' in rest ? rest.subtype : undefined;

  test(`${tab}: an item is added, edited, marked done, reopened, and deleted`, async () => {
    const api = fakeApi();
    openAt('/bucket-list');
    const tabs = await screen.findByRole('navigation', { name: 'Category' });
    fireEvent.click(within(tabs).getByRole('link', { name: tab }));
    expect(window.location.pathname).toBe(`/bucket-list/${key}`);

    let dialog = await openDialog('Add item');
    type(dialog, 'Title', '  첫 항목  ');
    type(dialog, field, '헤세');
    type(dialog, 'Cost (KRW, optional)', '15,000');
    type(dialog, 'Planned date (optional)', '2027-03-01');
    if (subtype) await choose(dialog, 'Subtype', subtype[0]);
    fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
    await dialogClosed();
    expect(api.requests.at(-1)).toEqual({
      method: 'POST',
      path: '/api/items',
      body: {
        category: key,
        title: '첫 항목',
        subtype: subtype ? subtype[1] : null,
        costKrw: 15000,
        plannedDate: '2027-03-01',
        link: null,
        details: detail,
        tags: [],
        companions: [],
      },
    });
    expect(await screen.findByText('첫 항목')).toBeInTheDocument();
    expect(screen.getByText(/Cost ₩15,000 · Planned Mar 1, 2027/)).toBeInTheDocument();

    dialog = await openDialog('Edit 첫 항목');
    expect(dialog.getByLabelText('Title')).toHaveValue('첫 항목');
    expect(dialog.getByLabelText(field)).toHaveValue('헤세');
    type(dialog, 'Title', '고친 항목');
    type(dialog, 'Cost (KRW, optional)', '');
    fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
    await dialogClosed();
    expect(api.requests.at(-1)?.method).toBe('PATCH');
    expect(api.requests.at(-1)?.body).toMatchObject({ title: '고친 항목', costKrw: null });

    dialog = await openDialog('Mark 고친 항목 as done');
    expect(dialog.getByLabelText('Completed date')).toHaveValue(TODAY);
    fireEvent.click(dialog.getByRole('button', { name: 'Mark as done' }));
    await dialogClosed();
    expect(api.requests.at(-1)?.body).toEqual({ status: 'done', completedDate: TODAY });
    expect(await screen.findByText(new RegExp(`Completed Oct 31, 2026`))).toBeInTheDocument();

    dialog = await openDialog('Mark 고친 항목 as not done');
    fireEvent.click(dialog.getByRole('button', { name: 'Mark as not done' }));
    await dialogClosed();
    expect(api.requests.at(-1)?.body).toEqual({
      status: 'wishlist',
      completedDate: null,
      rating: null,
      subRatings: {},
      review: null,
    });

    dialog = await openDialog('Delete 고친 항목');
    vi.useFakeTimers({ shouldAdvanceTime: true });
    fireEvent.click(dialog.getByRole('button', { name: 'Delete' }));
    await dialogClosed();
    expect(await screen.findByText(`No ${tab} items`)).toBeInTheDocument();
    endToast();
    await waitFor(() => expect(api.requests.at(-1)?.method).toBe('DELETE'));
  });
}

test('each tab shows only the items of its category', async () => {
  fakeApi([
    { category: 'reading', title: '데미안' },
    { category: 'travel', title: '교토' },
  ]);
  openAt('/bucket-list/reading');
  expect(await screen.findByText('데미안')).toBeInTheDocument();
  expect(screen.queryByText('교토')).toBeNull();
  const tabs = screen.getByRole('navigation', { name: 'Category' });
  expect(within(tabs).getByRole('link', { name: 'Reading' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  fireEvent.click(within(tabs).getByRole('link', { name: 'Travel' }));
  expect(await screen.findByText('교토')).toBeInTheDocument();
  expect(screen.queryByText('데미안')).toBeNull();
});

test('the main menu link opens the first category', async () => {
  fakeApi();
  openAt('/');
  const menu = sidebarMenu();
  fireEvent.click(within(menu).getByRole('link', { name: 'Bucket list' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Bucket list' })).toBeInTheDocument();
  await waitFor(() => expect(window.location.pathname).toBe('/bucket-list/reading'));
  expect(within(menu).getByRole('link', { name: 'Bucket list' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('an unknown category address falls back to the first category', async () => {
  fakeApi();
  openAt('/bucket-list/no-such-category');
  await waitFor(() => expect(window.location.pathname).toBe('/bucket-list/reading'));
  expect(await screen.findByText('No Reading items')).toBeInTheDocument();
});

test('item titles follow the page heading order', async () => {
  fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  expect(await screen.findByRole('heading', { level: 2, name: /데미안/ })).toBeInTheDocument();
});

test('a server validation error stays in the open form in Korean', async () => {
  const api = fakeApi();
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Add item');
  type(dialog, 'Author (optional)', '헤세');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent('Title is required');
  expect(dialog.getByLabelText('Author (optional)')).toHaveValue('헤세');
  expect(dialog.getByRole('button', { name: 'Save' })).toBeEnabled();
  expect(api.items).toHaveLength(0);
});

test('every drink field is sent, and the vintage as a number', async () => {
  const api = fakeApi();
  openAt('/bucket-list/drink');
  const dialog = await openDialog('Add item');
  type(dialog, 'Title', '샤블리');
  await choose(dialog, 'Subtype', 'Wine');
  type(dialog, 'Producer (optional)', 'Domaine');
  type(dialog, 'Region (optional)', '부르고뉴');
  type(dialog, 'Vintage (optional)', '2019');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body['details']).toEqual({
    producer: 'Domaine',
    region: '부르고뉴',
    vintage: 2019,
  });
});

for (const text of ['expensive', '15.000', '1e3', '1,5']) {
  test(`a cost of ${text} is left for the server to explain`, async () => {
    const api = fakeApi();
    api.failNext = { status: 400, error: 'Cost must be a whole number of won, 0 or more' };
    openAt('/bucket-list/reading');
    const dialog = await openDialog('Add item');
    type(dialog, 'Title', '데미안');
    type(dialog, 'Cost (KRW, optional)', text);
    fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
    expect(await dialog.findByRole('alert')).toHaveTextContent(
      'Cost must be a whole number of won, 0 or more',
    );
    expect(api.requests.at(-1)?.body['costKrw']).toBe(text);
  });
}

test('the completed date defaults to today in Asia/Seoul, not UTC', async () => {
  vi.setSystemTime(new Date('2026-10-31T15:00:00Z'));
  fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Mark 데미안 as done');
  expect(dialog.getByLabelText('Completed date')).toHaveValue('2026-11-01');
});

test('a rejected completed date stays in the completion dialog', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  api.failNext = { status: 400, error: 'Completed date cannot be after today' };
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Mark 데미안 as done');
  type(dialog, 'Completed date', '2027-01-01');
  fireEvent.click(dialog.getByRole('button', { name: 'Mark as done' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent(
    'Completed date cannot be after today',
  );
});

// Each category's criteria come from the shared table (shared/contract.ts), which the server's
// test in backend/test/items.test.ts also walks.
for (const { key: category, criteria: rules } of CATEGORIES) {
  const criteria = Object.fromEntries(rules.map(({ key, label }) => [label, key]));
  test(`${category}: the rating form shows and sends the criteria of its category`, async () => {
    const api = fakeApi([{ category, title: 'Log', status: 'done', completedDate: '2026-10-01' }]);
    openAt(`/bucket-list/${category}`);
    const dialog = await openDialog('Rate Log');
    expect(dialog.getAllByRole('combobox')).toHaveLength(Object.keys(criteria).length + 1);
    expect(dialog.getByRole('combobox', { name: 'Overall rating' })).toBeInTheDocument();
    const expected: Record<string, number> = {};
    for (const [name, key] of Object.entries(criteria)) {
      await choose(dialog, name, '3.5');
      expected[key] = 3.5;
    }
    fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
    await dialogClosed();
    expect(api.requests.at(-1)?.body).toEqual({ rating: null, subRatings: expected });
  });
}

test('a link is saved, opens in a new tab, and can be cleared', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  let dialog = await openDialog('Edit 데미안');
  type(dialog, 'Link (optional)', ' https://example.com/book ');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body['link']).toBe('https://example.com/book');
  const link = await screen.findByRole('link', { name: 'Open link for 데미안' });
  expect(link).toHaveAttribute('href', 'https://example.com/book');
  expect(link).toHaveAttribute('target', '_blank');
  expect(link).toHaveAttribute('rel', 'noopener noreferrer');

  dialog = await openDialog('Edit 데미안');
  expect(dialog.getByLabelText('Link (optional)')).toHaveValue('https://example.com/book');
  type(dialog, 'Link (optional)', '');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body['link']).toBeNull();
  await waitFor(() =>
    expect(screen.queryByRole('link', { name: 'Open link for 데미안' })).toBeNull(),
  );
});

for (const { category, name, label } of [
  { category: 'restaurant', name: 'Open Naver Map link', label: 'Naver Map link (optional)' },
  { category: 'shopping', name: 'Open Shop link', label: 'Shop link (optional)' },
]) {
  test(`${category}: the link is named for the category and opens in a new tab`, async () => {
    const api = fakeApi([{ category, title: '항목' }]);
    openAt(`/bucket-list/${category}`);
    const dialog = await openDialog('Edit 항목');
    type(dialog, label, 'https://example.com/place');
    fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
    await dialogClosed();
    expect(api.requests.at(-1)?.body['link']).toBe('https://example.com/place');
    const link = await screen.findByRole('link', { name: `${name} for 항목` });
    expect(link).toHaveAttribute('href', 'https://example.com/place');
    expect(link).toHaveAttribute('target', '_blank');
  });
}

test('a rejected link stays in the form in Korean', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  api.failNext = {
    status: 400,
    error: 'Link must be an address that starts with http:// or https://',
  };
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Edit 데미안');
  type(dialog, 'Link (optional)', 'javascript:alert(1)');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent(
    'Link must be an address that starts with http:// or https://',
  );
  expect(api.requests.at(-1)?.body['link']).toBe('javascript:alert(1)');
});

test('only done items can be rated or reviewed', async () => {
  fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  await screen.findByText('데미안');
  expect(screen.queryByRole('button', { name: 'Rate 데미안' })).toBeNull();
  expect(screen.queryByRole('button', { name: 'Review 데미안' })).toBeNull();
});

const doneBook = { title: '데미안', status: 'done', completedDate: '2026-10-01' } as const;

test('a review is written, previewed by its first line, edited, and cleared', async () => {
  const api = fakeApi([doneBook]);
  openAt('/bucket-list/reading');
  let dialog = await openDialog('Review 데미안');
  type(dialog, 'Review', '  First line\nSecond line  ');
  expect(dialog.getByText('2/5 lines · 22/500 characters')).toBeInTheDocument();
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body).toEqual({ review: 'First line\nSecond line' });
  expect(await screen.findByText('First line')).toBeInTheDocument();
  expect(screen.queryByText(/Second line/)).toBeNull();

  dialog = await openDialog('Review 데미안');
  expect(dialog.getByLabelText('Review')).toHaveValue('First line\nSecond line');
  type(dialog, 'Review', 'Edited first line\nEdited second line');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body).toEqual({ review: 'Edited first line\nEdited second line' });
  expect(await screen.findByText('Edited first line')).toBeInTheDocument();
  expect(screen.queryByText('첫 줄')).toBeNull();

  dialog = await openDialog('Review 데미안');
  type(dialog, 'Review', '   ');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body).toEqual({ review: null });
  await waitFor(() => expect(screen.queryByText('Edited first line')).toBeNull());
});

test('the preview skips lines that show nothing', async () => {
  fakeApi([
    { ...doneBook, review: '\u200b\nOnly the second line shows' },
    { ...doneBook, title: '수레바퀴', review: '\u200b' },
  ]);
  openAt('/bucket-list/reading');
  expect(await screen.findByText('Only the second line shows')).toBeInTheDocument();
  const card = screen.getByRole('heading', { name: /수레바퀴/ }).closest('[data-slot="card"]');
  // Only the summary line with the completed date remains.
  expect(card?.querySelectorAll('[data-slot="card-content"] p')).toHaveLength(1);
});

for (const blank of ['\u200e', '\u00ad', '\u115f', '\u1160', '\u2800', '\u3164', '\uffa0']) {
  const code = blank.codePointAt(0)!.toString(16);
  test(`the preview skips a first line of only U+${code}`, async () => {
    fakeApi([{ ...doneBook, review: `${blank}\nOnly the second line shows` }]);
    openAt('/bucket-list/reading');
    expect(await screen.findByText('Only the second line shows')).toBeInTheDocument();
  });
}

test('other line separators count as lines, like on the server', async () => {
  const api = fakeApi([doneBook]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Review 데미안');
  type(dialog, 'Review', 'ㄱ\u2028ㄴ\u2029ㄷ\u0085ㄹ\rㅁ\r\nㅂ');
  expect(dialog.getByText('6/5 lines · 11/500 characters')).toBeInTheDocument();
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent('Review must be 5 lines or fewer');
  expect(api.requests).toHaveLength(0);
});

test('editing the review clears the previous error', async () => {
  fakeApi([doneBook]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Review 데미안');
  type(dialog, 'Review', 'ㄱ\nㄴ\nㄷ\nㄹ\nㅁ\nㅂ');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialog.findByRole('alert');
  type(dialog, 'Review', 'ㄱ');
  expect(dialog.queryByRole('alert')).toBeEmptyDOMElement();
});

for (const [name, text, message] of [
  ['6 lines', 'ㄱ\nㄴ\nㄷ\nㄹ\nㅁ\nㅂ', 'Review must be 5 lines or fewer'],
  ['501 characters', '가'.repeat(501), 'Review must be 500 characters or fewer'],
] as const) {
  test(`a review of ${name} is stopped in the form without a request`, async () => {
    const api = fakeApi([doneBook]);
    openAt('/bucket-list/reading');
    const dialog = await openDialog('Review 데미안');
    type(dialog, 'Review', text);
    fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
    expect(await dialog.findByRole('alert')).toHaveTextContent(message);
    expect(api.requests).toHaveLength(0);
  });
}

test('5 lines and 500 characters are sent, and a server error stays in the form', async () => {
  const api = fakeApi([doneBook]);
  api.failNext = { status: 400, error: 'Review contains a character that is not allowed' };
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Review 데미안');
  const text = `${'가'.repeat(495)}\n\n\n\n나`;
  type(dialog, 'Review', text);
  expect(dialog.getByText('5/5 lines · 500/500 characters')).toBeInTheDocument();
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent(
    'Review contains a character that is not allowed',
  );
  expect(api.requests.at(-1)?.body).toEqual({ review: text });
  expect(dialog.getByLabelText('Review')).toHaveValue(text);
});

test('a done item gets a rating and sub-ratings, shown with their average', async () => {
  const api = fakeApi([{ title: '데미안', status: 'done', completedDate: '2026-10-01' }]);
  openAt('/bucket-list/reading');
  let dialog = await openDialog('Rate 데미안');
  await choose(dialog, 'Overall rating', '4.5');
  await choose(dialog, 'Content', '5');
  await choose(dialog, 'Lingering impression', '4');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body).toEqual({
    rating: 4.5,
    subRatings: { content: 5, afterglow: 4 },
  });
  expect(await screen.findByText('Rating 4.5')).toBeInTheDocument();
  expect(
    screen.getByText('Content 5 · Lingering impression 4 (sub-rating average 4.5, for reference)'),
  ).toBeInTheDocument();

  dialog = await openDialog('Rate 데미안');
  expect(dialog.getByRole('combobox', { name: 'Overall rating' })).toHaveTextContent('4.5');
  await choose(dialog, 'Overall rating', 'None');
  await choose(dialog, 'Content', 'None');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body).toEqual({ rating: null, subRatings: { afterglow: 4 } });
});

test('a rejected rating stays in the rating form in Korean', async () => {
  const api = fakeApi([{ title: '데미안', status: 'done', completedDate: '2026-10-01' }]);
  api.failNext = { status: 400, error: 'Items that are not done cannot have a rating' };
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Rate 데미안');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent(
    'Items that are not done cannot have a rating',
  );
});

test('a done item edits its completed date in the form', async () => {
  const api = fakeApi([{ title: '데미안', status: 'done', completedDate: '2026-10-01' }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Edit 데미안');
  expect(dialog.getByLabelText('Completed date')).toHaveValue('2026-10-01');
  type(dialog, 'Completed date', '2026-10-02');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body['completedDate']).toBe('2026-10-02');
});

test('the form cannot close while saving, so a failure is still shown', async () => {
  const api = fakeApi();
  const held = gate();
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Add item');
  type(dialog, 'Title', '데미안');
  api.gate = held.promise;
  api.failNext = { status: 500, error: 'A server error occurred' };
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await waitFor(() => expect(dialog.getByRole('button', { name: /Save/ })).toBeDisabled());
  pressEscape();
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  api.gate = null;
  held.open();
  expect(await dialog.findByRole('alert')).toHaveTextContent('A server error occurred');
  // The input was not saved, so closing asks first (#444).
  pressEscape();
  fireEvent.click(within(await question()).getByRole('button', { name: 'Discard' }));
  await dialogClosed();
});

test('changes show the server response even when the reload after them fails', async () => {
  const api = fakeApi([{ title: '데미안', costKrw: 1000 }]);
  openAt('/bucket-list/reading');
  await screen.findByText('데미안');
  api.failList = true;

  let dialog = await openDialog('Add item');
  type(dialog, 'Title', '수레바퀴');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(await screen.findByText('수레바퀴')).toBeInTheDocument();
  expect(screen.getByText('Saved')).toHaveAttribute('role', 'status');
  // The failed reload is reported, but the list keeps the saved item.
  expect(await findLive('alert')).toHaveTextContent('A server error occurred');

  // The next edit starts from the saved values, so it cannot bring old ones back.
  dialog = await openDialog('Edit 데미안');
  type(dialog, 'Title', '고친 제목');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  dialog = await openDialog('Edit 고친 제목');
  expect(dialog.getByLabelText('Title')).toHaveValue('고친 제목');
  fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }));
  await dialogClosed();

  dialog = await openDialog('Mark 고친 제목 as done');
  fireEvent.click(dialog.getByRole('button', { name: 'Mark as done' }));
  await dialogClosed();
  dialog = await openDialog('Mark 고친 제목 as not done');
  fireEvent.click(dialog.getByRole('button', { name: 'Mark as not done' }));
  await dialogClosed();
  expect(await screen.findByRole('button', { name: 'Mark 고친 제목 as done' })).toBeInTheDocument();

  dialog = await openDialog('Delete 고친 제목');
  vi.useFakeTimers({ shouldAdvanceTime: true });
  fireEvent.click(dialog.getByRole('button', { name: 'Delete' }));
  await dialogClosed();
  endToast();
  await waitFor(() => expect(api.requests.at(-1)?.method).toBe('DELETE'));
  await waitFor(() => expect(screen.queryByText('고친 제목')).toBeNull());
  expect(screen.getByText('수레바퀴')).toBeInTheDocument();
  expect(getLive('alert')).toHaveTextContent('A server error occurred');
});

test('a save closes the form and shows the item without waiting for the list', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  await screen.findByText('데미안');
  const held = gate();
  api.listGate = held.promise;

  let dialog = await openDialog('Add item');
  type(dialog, 'Title', '수레바퀴');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(screen.getByText('수레바퀴')).toBeInTheDocument();
  expect(screen.getByText('Saved')).toHaveAttribute('role', 'status');

  dialog = await openDialog('Delete 데미안');
  vi.useFakeTimers({ shouldAdvanceTime: true });
  fireEvent.click(dialog.getByRole('button', { name: 'Delete' }));
  await dialogClosed();
  expect(screen.queryByText('데미안')).toBeNull();
  endToast();
  await waitFor(() => expect(api.requests.at(-1)?.method).toBe('DELETE'));
  expect(screen.queryByText('데미안')).toBeNull();

  await act(async () => {
    held.open();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(screen.queryByText('데미안')).toBeNull();
  expect(screen.getByText('수레바퀴')).toBeInTheDocument();
});

test('a failed reload after the first load keeps the list, says so, and can be tried again', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Edit 데미안');
  api.failList = true;
  type(dialog, 'Title', '고친 제목');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(await findLive('alert')).toHaveTextContent('A server error occurred');
  expect(screen.getByText('고친 제목')).toBeInTheDocument();

  api.failList = false;
  api.items = [...api.items, { ...at(api.items, 0), id: 9, title: '수레바퀴' }];
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByText('수레바퀴')).toBeInTheDocument();
  await waitFor(() => expect(queryLive('alert')).toBeNull());
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
});

test('a slow older list response cannot replace a newer one', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Edit 데미안');

  // The 404 starts a reload that answers with the old list, late.
  const held = gate();
  api.listGate = held.promise;
  api.failNext = { status: 404, error: 'Item not found' };
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent('Item not found');

  api.listGate = null;
  type(dialog, 'Title', '고친 제목');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(await screen.findByText('고친 제목')).toBeInTheDocument();

  await act(async () => {
    held.open();
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(screen.getByText('고친 제목')).toBeInTheDocument();
  expect(screen.queryByText('데미안')).toBeNull();
});

test('editing an item that is already gone reports it and refreshes the list', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Edit 데미안');
  api.items = [];
  api.failNext = { status: 404, error: 'Item not found' };
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  expect(await dialog.findByRole('alert')).toHaveTextContent('Item not found');
  fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }));
  await dialogClosed();
  expect(await screen.findByText('No Reading items')).toBeInTheDocument();
});

test('deleting an item that is already gone reports it and refreshes the list', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Delete 데미안');
  api.items = [];
  api.failNext = { status: 404, error: 'Item not found' };
  vi.useFakeTimers({ shouldAdvanceTime: true });
  fireEvent.click(dialog.getByRole('button', { name: 'Delete' }));
  await dialogClosed();
  endToast();
  expect(await screen.findByText('데미안 was not deleted: Item not found')).toBeInTheDocument();
  expect(await screen.findByText('No Reading items')).toBeInTheDocument();
});

test('deleting an item names its records, hides it at once, and deletes only when Undo is not pressed (#440)', async () => {
  const api = fakeApi([{ title: 'First book' }, { title: 'Second book' }]);
  api.quotes = [
    { id: 1, itemId: 1, text: 'Test quote', page: null, note: null },
    { id: 2, itemId: 1, text: 'Another test quote', page: null, note: null },
  ];
  openAt('/bucket-list/reading');
  let dialog = await openDialog('Delete First book');
  expect(await dialog.findByText('Deleted with it: 2 quotes.')).toBeInTheDocument();
  fireEvent.click(dialog.getByRole('button', { name: 'Cancel' }));
  await dialogClosed();
  await waitFor(() =>
    expect(screen.getByRole('button', { name: 'Delete First book' })).toHaveFocus(),
  );

  vi.useFakeTimers({ shouldAdvanceTime: true });
  dialog = await openDialog('Delete First book');
  fireEvent.click(dialog.getByRole('button', { name: 'Delete' }));
  await dialogClosed();
  expect(screen.queryByText('First book')).toBeNull();
  // The card is gone, so the focus moves to the next item.
  await waitFor(() => expect(document.getElementById('item-2')).toHaveFocus());
  expect(screen.getByText(/Undo brings it back with its records and photos/)).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Undo' }));
  expect(await screen.findByText('First book')).toBeInTheDocument();
  endToast();
  expect(api.requests).toEqual([]);

  dialog = await openDialog('Delete First book');
  fireEvent.click(dialog.getByRole('button', { name: 'Delete' }));
  await dialogClosed();
  endToast();
  await waitFor(() => expect(api.items.map(({ title }) => title)).toEqual(['Second book']));
  expect(screen.queryByText('First book')).toBeNull();
});

test('the delete dialog names every kind of record, none, and a failed count (#440)', async () => {
  const api = fakeApi([
    { category: 'drink', subtype: 'wine', title: 'Test wine' },
    { category: 'drink', subtype: 'wine', title: 'Empty wine' },
  ]);
  api.logs = [{ id: 1, itemId: 1, date: TODAY, rating: null, note: null, costKrw: null }];
  api.photos = [
    { id: 1, itemId: 1 },
    { id: 2, itemId: 1 },
  ];
  openAt('/bucket-list/drink');
  let dialog = await openDialog('Delete Test wine');
  expect(await dialog.findByText('Deleted with it: 1 tasting and 2 photos.')).toBeInTheDocument();
  pressEscape();
  await dialogClosed();
  dialog = await openDialog('Delete Empty wine');
  expect(await dialog.findByText('It has no tastings or photos.')).toBeInTheDocument();
  pressEscape();
  await dialogClosed();
  api.items = [];
  api.photos = null;
  dialog = await openDialog('Delete Test wine');
  expect(await dialog.findByText(/could not be checked/)).toBeInTheDocument();
});

test('a failed list load is reported, and the retry button waits for its request', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  api.failList = true;
  openAt('/bucket-list/reading');
  expect(
    (await screen.findByText('A server error occurred')).closest('[role="alert"]'),
  ).not.toBeNull();
  const held = gate();
  api.gate = held.promise;
  api.failList = false;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(screen.getByRole('button', { name: /Try again/ })).toHaveAttribute(
    'aria-disabled',
    'true',
  );
  api.gate = null;
  held.open();
  expect(await screen.findByText('데미안')).toBeInTheDocument();
  expect(queryLive('alert')).toBeNull();
});

for (const name of ['Add item', 'Edit 데미안', 'Mark 데미안 as done', 'Delete 데미안']) {
  test(`closing the dialog of "${name}" returns focus to its button`, async () => {
    fakeApi([{ title: '데미안' }]);
    openAt('/bucket-list/reading');
    const button = await screen.findByRole('button', { name });
    button.focus();
    fireEvent.click(button);
    await screen.findByRole('dialog');
    pressEscape();
    await dialogClosed();
    await waitFor(() => expect(document.activeElement).toBe(button));
  });
}

const pressOutside = async () => {
  // Radix starts to listen for an outside press one tick after the dialog opened.
  await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
  const overlay = document.querySelector('[data-slot="dialog-overlay"]');
  if (!overlay) throw new Error('No dialog is open');
  fireEvent.pointerDown(overlay, { button: 0, pointerType: 'mouse' });
  fireEvent.click(overlay);
};

for (const [name, close] of [
  ['an outside press', pressOutside],
  ['Escape', () => void pressEscape()],
  ['the X', () => void fireEvent.click(at(screen.getAllByRole('button', { name: 'Close' }), 0))],
] as const) {
  test(`${name} asks before it drops a typed review, and closes an untouched one at once (#444)`, async () => {
    fakeApi([{ title: '데미안', status: 'done', completedDate: TODAY }]);
    openAt('/bucket-list/reading');
    await openDialog('Review 데미안');
    await close();
    await dialogClosed();

    const dialog = await openDialog('Review 데미안');
    type(dialog, 'Review', 'Test review');
    await close();
    await keepEditing();
    expect(dialog.getByLabelText('Review')).toHaveValue('Test review');

    await close();
    fireEvent.click(within(await question()).getByRole('button', { name: 'Discard' }));
    await dialogClosed();
    const reopened = await openDialog('Review 데미안');
    expect(reopened.getByLabelText('Review')).toHaveValue('');
  });
}

test('a new item with an added tag or a chosen subtype asks, and taken back text does not (#444)', async () => {
  fakeApi();
  openAt('/bucket-list/screen');
  let dialog = await openDialog('Add item');
  type(dialog, 'Title', 'Test');
  type(dialog, 'Title', '');
  pressEscape();
  await dialogClosed();

  dialog = await openDialog('Add item');
  type(dialog, 'Tags (optional)', 'one');
  fireEvent.click(dialog.getByRole('button', { name: 'Add tag' }));
  pressEscape();
  fireEvent.click(within(await question()).getByRole('button', { name: 'Discard' }));
  await dialogClosed();

  dialog = await openDialog('Add item');
  await choose(dialog, 'Subtype', 'Movie');
  pressEscape();
  await question();
});

test('a typed quote is not dropped by closing the panel or changing its tab, and a saved one asks nothing (#444)', async () => {
  fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Quotes of 데미안');
  await dialog.findByText('No quotes yet');
  type(dialog, 'Quote', 'Test quote');
  pressEscape();
  await keepEditing();

  const info = dialog.getByRole('tab', { name: /Info/ });
  // A browser also moves the focus to the pressed tab, and the closed question returns it there.
  fireEvent.mouseDown(info, { button: 0 });
  act(() => info.focus());
  await keepEditing();
  expect(dialog.getByLabelText('Quote')).toHaveValue('Test quote');

  fireEvent.click(dialog.getByRole('button', { name: 'Add quote' }));
  await dialog.findByText('Added the quote');
  pressEscape();
  await dialogClosed();
});

test('a linked item is focused once, and a later reload does not move the focus', async () => {
  fakeApi([{ title: '데미안' }, { title: '수레바퀴' }]);
  openAt('/bucket-list/reading#item-2');
  const item = (await screen.findByRole('heading', { name: /수레바퀴/ })).closest('li');
  await waitFor(() => expect(document.activeElement).toBe(item));
  // The mark follows the address, not the focus, so a click elsewhere in a card marks nothing.
  const other = screen.getByRole('heading', { name: /데미안/ }).closest('li');
  expect(item).toHaveAttribute('aria-current', 'true');
  expect(other).not.toHaveAttribute('aria-current');
  other?.focus();
  expect(other).not.toHaveAttribute('aria-current');
  expect(item).toHaveAttribute('aria-current', 'true');

  const edit = screen.getByRole('button', { name: 'Edit 데미안' });
  edit.focus();
  const dialog = await openDialog('Edit 데미안');
  type(dialog, 'Title', '고친 제목');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  await screen.findByText('고친 제목');
  await waitFor(() => expect(document.activeElement).toBe(edit));
});

for (const hash of ['#item-99', '#%E0%A4%A', '#item-1%']) {
  test(`an address with the unknown item ${hash} shows the list without moving the focus`, async () => {
    fakeApi([{ title: '데미안' }]);
    openAt(`/bucket-list/reading${hash}`);
    const item = (await screen.findByRole('heading', { name: /데미안/ })).closest('li');
    expect(document.activeElement).toBe(document.body);
    expect(item).not.toHaveAttribute('aria-current');
  });
}

test('the count reads 1 item, and more than one as items', async () => {
  const api = fakeApi([{ title: '데미안' }]);
  openAt('/bucket-list/reading');
  expect(await screen.findByText('1 item')).toBeInTheDocument();
  const dialog = await openDialog('Add item');
  type(dialog, 'Title', '수레바퀴');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(await screen.findByText('2 items')).toBeInTheDocument();
  expect(api.items).toHaveLength(2);
});

test('reopening a done item asks and reports "Mark as not done"', async () => {
  fakeApi([{ title: '데미안', status: 'done', completedDate: '2026-10-01' }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Mark 데미안 as not done');
  expect(dialog.getByRole('heading', { name: 'Mark as not done?' })).toBeInTheDocument();
  fireEvent.click(dialog.getByRole('button', { name: 'Mark as not done' }));
  await dialogClosed();
  expect(await screen.findByText('Marked as not done')).toHaveAttribute('role', 'status');
  expect(screen.getByRole('button', { name: 'Mark 데미안 as done' })).toBeInTheDocument();
});

test('the bucket list asks for every page until the last one (#144)', async () => {
  const asked: string[] = [];
  const book = (id: number, title: string) => itemRow(id, { title });
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string) => {
      if (path === '/api/health') return Promise.resolve(json({ today: TODAY }));
      if (path === '/api/settings')
        return Promise.resolve(
          json({
            settings: { timeZone: 'Asia/Seoul', weightUnit: 'kg', currency: 'KRW' },
            saved: true,
          }),
        );
      asked.push(path);
      return Promise.resolve(
        path.endsWith('offset=2')
          ? json({ items: [book(3, '세 번째')], nextOffset: null, total: 3 })
          : json({ items: [book(1, '첫 번째'), book(2, '두 번째')], nextOffset: 2, total: 3 }),
      );
    }),
  );
  openAt('/bucket-list/reading');
  expect(await screen.findByText('세 번째')).toBeInTheDocument();
  expect(screen.getByText('첫 번째')).toBeInTheDocument();
  expect(screen.getByText('3 items')).toBeInTheDocument();
  expect(asked).toEqual(['/api/items?limit=500', '/api/items?limit=500&offset=2']);
});

test('a change on the bucket list shows on the table at once, within the cache time (#158)', async () => {
  fakeApi([{ title: 'Old title' }]);
  openAt('/table', { staleTime: 30_000 });
  expect(await screen.findByRole('link', { name: 'Old title' })).toBeInTheDocument();
  const menu = sidebarMenu();
  fireEvent.click(within(menu).getByRole('link', { name: 'Bucket list' }));
  const dialog = await openDialog('Edit Old title');
  type(dialog, 'Title', 'New title');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  fireEvent.click(within(menu).getByRole('link', { name: 'Table view' }));
  expect(await screen.findByRole('link', { name: 'New title' })).toBeInTheDocument();
});

test('a book keeps quotes that are added, edited, deleted, and still there after a reload (#217)', async () => {
  const api = fakeApi([
    { category: 'reading', title: '데미안' },
    { category: 'travel', title: '교토' },
  ]);
  openAt('/bucket-list/reading');
  let dialog = await openDialog('Quotes of 데미안');
  expect(await dialog.findByText('No quotes yet')).toBeInTheDocument();
  const addQuote = async (text: string, page: string, note: string) => {
    type(dialog, 'Quote', text);
    type(dialog, 'Page (optional)', page);
    type(dialog, 'Note (optional)', note);
    fireEvent.click(dialog.getByRole('button', { name: 'Add quote' }));
    await waitFor(() => expect(dialog.getByLabelText('Quote')).toHaveValue(''));
    // The emptied form counts from zero again.
    expect(dialog.getByText('0/1000')).toBeInTheDocument();
  };
  await addQuote('새는 알에서 나오려고 투쟁한다.\n알은 세계이다.', '120', '핵심 문장');
  await addQuote('나는 나 자신에게서 솟아 나오려는 것', '', '');
  expect(api.requests.filter(({ method }) => method === 'POST')).toEqual([
    {
      method: 'POST',
      path: '/api/items/1/quotes',
      body: {
        text: '새는 알에서 나오려고 투쟁한다.\n알은 세계이다.',
        page: 120,
        note: '핵심 문장',
      },
    },
    {
      method: 'POST',
      path: '/api/items/1/quotes',
      body: { text: '나는 나 자신에게서 솟아 나오려는 것', page: null, note: null },
    },
  ]);
  const list = () =>
    within(screen.getByRole('list', { name: 'Quotes of 데미안' })).getAllByRole('listitem');
  await waitFor(() => expect(list()).toHaveLength(2));
  expect(at(list(), 0)).toHaveTextContent('p. 120 · 핵심 문장');

  // Edit the second quote in place.
  fireEvent.click(within(at(list(), 1)).getByRole('button', { name: /^Edit quote/ }));
  const edit = within(screen.getByRole('form', { name: 'Edit the quote' }));
  expect(edit.getByLabelText('Quote')).toHaveFocus();
  fireEvent.change(edit.getByLabelText('Page (optional)'), { target: { value: '7' } });
  fireEvent.click(edit.getByRole('button', { name: 'Save quote' }));
  await waitFor(() => expect(at(list(), 1)).toHaveTextContent('p. 7'));
  // The focus goes back to the Edit button of that quote.
  await waitFor(() =>
    expect(within(at(list(), 1)).getByRole('button', { name: /^Edit quote/ })).toHaveFocus(),
  );
  expect(api.requests.at(-1)).toMatchObject({ method: 'PATCH', path: '/api/items/1/quotes/2' });

  // Close the dialog, then open the app again as a reload would: the quotes come back from the server.
  pressEscape();
  await dialogClosed();
  cleanup();
  openAt('/bucket-list/reading');
  dialog = await openDialog('Quotes of 데미안');
  await waitFor(() => expect(list()).toHaveLength(2));
  expect(list().map((item) => item.querySelector('blockquote')?.textContent)).toEqual([
    '새는 알에서 나오려고 투쟁한다.\n알은 세계이다.',
    '나는 나 자신에게서 솟아 나오려는 것',
  ]);

  // A delete hides the quote at once and offers Undo; the DELETE goes out only when the toast ends (#339).
  vi.useFakeTimers({ shouldAdvanceTime: true });
  fireEvent.click(within(at(list(), 0)).getByRole('button', { name: /^Delete quote/ }));
  await waitFor(() => expect(list()).toHaveLength(1));
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }));
  await waitFor(() => expect(list()).toHaveLength(2));
  expect(api.requests.some((request) => request.method === 'DELETE')).toBe(false);

  fireEvent.click(within(at(list(), 0)).getByRole('button', { name: /^Delete quote/ }));
  await waitFor(() => expect(list()).toHaveLength(1));
  // The Delete button is gone, so the focus moves to the add form.
  await waitFor(() => expect(dialog.getByLabelText('Quote')).toHaveFocus());
  expect(api.quotes).toHaveLength(2);
  act(() => {
    vi.advanceTimersByTime(7000);
  });
  await waitFor(() =>
    expect(api.quotes.map(({ text }) => text)).toEqual(['나는 나 자신에게서 솟아 나오려는 것']),
  );
  expect(list()).toHaveLength(1);
  vi.useRealTimers();

  // Only reading items offer quotes.
  pressEscape();
  await dialogClosed();
  const tabs = screen.getByRole('navigation', { name: 'Category' });
  fireEvent.click(within(tabs).getByRole('link', { name: 'Travel' }));
  expect(await screen.findByText('교토')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: 'Quotes of 교토' })).toBeNull();
});

test('a wine keeps tastings newest first with the rating change, and only drinks and travel offer them (#214)', async () => {
  const api = fakeApi([
    { category: 'drink', subtype: 'wine', title: '샤또 마고' },
    { category: 'reading', title: '데미안' },
  ]);
  openAt('/bucket-list/drink');
  const dialog = await openDialog('Tastings of 샤또 마고');
  expect(dialog.getByRole('tab', { name: /^Tastings/, selected: true })).toBeInTheDocument();
  expect(await dialog.findByText('No tastings yet')).toBeInTheDocument();
  // The date starts at today.
  expect(dialog.getByLabelText('Date')).toHaveValue(TODAY);
  const addTasting = async (date: string, rating: string, cost: string, note: string) => {
    type(dialog, 'Date', date);
    await choose(dialog, 'Rating', rating);
    type(dialog, 'Cost (KRW, optional)', cost);
    type(dialog, 'Note (optional)', note);
    fireEvent.click(dialog.getByRole('button', { name: 'Add tasting' }));
    await waitFor(() => expect(dialog.getByLabelText('Note (optional)')).toHaveValue(''));
  };
  await addTasting('2026-03-01', '3.5', '90,000', '아직 닫혀 있음');
  await addTasting('2026-10-01', '4.5', '', '');
  expect(api.requests.filter(({ method }) => method === 'POST')).toEqual([
    {
      method: 'POST',
      path: '/api/items/1/logs',
      body: { date: '2026-03-01', rating: 3.5, costKrw: 90000, note: '아직 닫혀 있음' },
    },
    {
      method: 'POST',
      path: '/api/items/1/logs',
      body: { date: '2026-10-01', rating: 4.5, costKrw: null, note: null },
    },
  ]);
  const list = () =>
    within(screen.getByRole('list', { name: 'Tastings of 샤또 마고' })).getAllByRole('listitem');
  await waitFor(() => expect(list()).toHaveLength(2));
  // Newest first, with the change from the tasting before.
  expect(at(list(), 0)).toHaveTextContent('Oct 1, 2026Rating 4.5Up 1 since Mar 1, 2026');
  expect(at(list(), 1)).toHaveTextContent('Mar 1, 2026Rating 3.5Cost ₩90,000아직 닫혀 있음');
  expect(dialog.getByText('Rating over time, oldest first: 3.5 → 4.5')).toBeInTheDocument();

  // Edit the older tasting in place: its rating goes above the newer one.
  fireEvent.click(
    within(at(list(), 1)).getByRole('button', { name: 'Edit the tasting of Mar 1, 2026' }),
  );
  const edit = within(screen.getByRole('form', { name: 'Edit the tasting' }));
  expect(edit.getByLabelText('Date')).toHaveFocus();
  await choose(edit, 'Rating', '5');
  fireEvent.click(edit.getByRole('button', { name: 'Save tasting' }));
  await waitFor(() => expect(at(list(), 0)).toHaveTextContent('Down 0.5 since Mar 1, 2026'));
  await waitFor(() =>
    expect(
      within(at(list(), 1)).getByRole('button', { name: 'Edit the tasting of Mar 1, 2026' }),
    ).toHaveFocus(),
  );
  expect(api.requests.at(-1)).toMatchObject({
    method: 'PATCH',
    path: '/api/items/1/logs/1',
    body: { date: '2026-03-01', rating: 5, costKrw: 90000, note: '아직 닫혀 있음' },
  });

  vi.useFakeTimers({ shouldAdvanceTime: true });
  fireEvent.click(
    within(at(list(), 0)).getByRole('button', { name: 'Delete the tasting of Oct 1, 2026' }),
  );
  await waitFor(() => expect(list()).toHaveLength(1));
  await waitFor(() => expect(dialog.getByLabelText('Date')).toHaveFocus());
  expect(api.logs).toHaveLength(2);
  act(() => {
    vi.advanceTimersByTime(7000);
  });
  await waitFor(() => expect(api.logs.map(({ date }) => date)).toEqual(['2026-03-01']));
  vi.useRealTimers();
  // One rated tasting has nothing to compare with.
  expect(dialog.queryByText(/^Rating over time/)).toBeNull();
  expect(at(list(), 0)).not.toHaveTextContent('since');

  // Books do not offer tastings or visits.
  pressEscape();
  await dialogClosed();
  const tabs = screen.getByRole('navigation', { name: 'Category' });
  fireEvent.click(within(tabs).getByRole('link', { name: 'Reading' }));
  expect(await screen.findByText('데미안')).toBeInTheDocument();
  expect(screen.queryByRole('button', { name: /^(Tastings|Visits) of/ })).toBeNull();
});

test('tags and companions are added, suggested, saved, shown, and removed (#215)', async () => {
  const api = fakeApi([
    { category: 'travel', title: '교토', tags: ['with family'], companions: ['엄마'] },
  ]);
  openAt('/bucket-list/reading');
  let dialog = await openDialog('Add item');
  type(dialog, 'Title', '데미안');
  const tags = dialog.getByLabelText('Tags (optional)');
  // A name used on another item, even in another category, is suggested.
  fireEvent.change(tags, { target: { value: 'fam' } });
  fireEvent.click(await screen.findByRole('option', { name: 'with family' }));
  fireEvent.keyDown(tags, { key: 'Enter' });
  fireEvent.change(tags, { target: { value: '  birthday ' } });
  fireEvent.keyDown(tags, { key: ',' });
  // The same name again in other letters is not added twice.
  fireEvent.change(tags, { target: { value: 'BIRTHDAY' } });
  fireEvent.click(dialog.getByRole('button', { name: 'Add tag' }));
  expect(
    within(dialog.getByRole('list', { name: 'Added tags' }))
      .getAllByRole('listitem')
      .map((item) => item.textContent),
  ).toEqual(['with family', 'birthday']);
  // A name still in the field when the form is saved goes with it.
  type(dialog, 'Companions (optional)', '아빠');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body).toMatchObject({
    tags: ['with family', 'birthday'],
    companions: ['아빠'],
  });
  const card = within(await screen.findByRole('list', { name: 'Tags of 데미안' }));
  expect(card.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
    'with family',
    'birthday',
  ]);
  expect(screen.getByText('With 아빠')).toBeInTheDocument();

  dialog = await openDialog('Edit 데미안');
  fireEvent.click(dialog.getByRole('button', { name: 'Remove tag with family' }));
  expect(dialog.getByLabelText('Tags (optional)')).toHaveFocus();
  // A name in the list is not suggested again; a removed one is.
  fireEvent.change(dialog.getByLabelText('Tags (optional)'), { target: { value: 'BIRTH' } });
  expect(screen.queryByRole('option', { name: 'birthday' })).toBeNull();
  fireEvent.change(dialog.getByLabelText('Tags (optional)'), { target: { value: 'fam' } });
  expect(await screen.findByRole('option', { name: 'with family' })).toBeInTheDocument();
  fireEvent.change(dialog.getByLabelText('Tags (optional)'), { target: { value: '' } });
  fireEvent.click(dialog.getByRole('button', { name: 'Remove companion 아빠' }));
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests.at(-1)?.body).toMatchObject({ tags: ['birthday'], companions: [] });
  await waitFor(() => expect(screen.queryByText('With 아빠')).toBeNull());
});

test('the status chips filter the items, are kept in the address, and reset from the empty state (#334)', async () => {
  fakeApi([
    { category: 'reading', title: '데미안', status: 'wishlist' },
    { category: 'reading', title: '싯다르타', status: 'done', completedDate: TODAY },
    { category: 'travel', title: '교토', status: 'wishlist' },
  ]);
  openAt('/bucket-list/reading');
  expect(await screen.findByText('데미안')).toBeInTheDocument();
  expect(screen.getByText('싯다르타')).toBeInTheDocument();
  const show = screen.getByRole('radiogroup', { name: 'Show' });
  fireEvent.click(within(show).getByRole('radio', { name: 'Done' }));
  await waitFor(() => expect(window.location.search).toBe('?status=done'));
  expect(screen.queryByText('데미안')).toBeNull();
  expect(screen.getByText('싯다르타')).toBeInTheDocument();
  fireEvent.click(within(show).getByRole('radio', { name: 'Want to do' }));
  await waitFor(() => expect(window.location.search).toBe('?status=wishlist'));
  expect(screen.getByText('데미안')).toBeInTheDocument();
  expect(screen.queryByText('싯다르타')).toBeNull();
  // Another category has no done item: the filter explains it and can be reset.
  const tabs = screen.getByRole('navigation', { name: 'Category' });
  fireEvent.click(within(tabs).getByRole('link', { name: 'Travel' }));
  const travelShow = await screen.findByRole('radiogroup', { name: 'Show' });
  fireEvent.click(within(travelShow).getByRole('radio', { name: 'Done' }));
  expect(await screen.findByText('No items match these filters')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Reset filters' }));
  expect(await screen.findByText('교토')).toBeInTheDocument();
  expect(within(travelShow).getByRole('radio', { name: 'All' })).toBeChecked();
});

test('the floating add button opens the same add dialog as the page button (#334)', async () => {
  fakeApi();
  openAt('/bucket-list/reading');
  await screen.findByRole('button', { name: 'Add item' });
  const dialog = await openDialog('Add a new item');
  expect(dialog.getByRole('heading', { name: 'Add item' })).toBeInTheDocument();
});

test('the item panel has Info, Quotes and Photos tabs with counts, and opens on the tab of the button (#335)', async () => {
  const api = fakeApi([{ category: 'reading', title: '데미안', costKrw: 12500 }]);
  api.quotes.push(
    { id: 1, itemId: 1, text: '첫째', page: null, note: null },
    { id: 2, itemId: 1, text: '둘째', page: 7, note: null },
  );
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Quotes of 데미안');
  expect(dialog.getByRole('tab', { name: /^Quotes/, selected: true })).toBeInTheDocument();
  expect(await dialog.findByLabelText('2 in total')).toBeInTheDocument();
  expect(await dialog.findByLabelText('0 in total')).toBeInTheDocument();
  fireEvent.mouseDown(dialog.getByRole('tab', { name: /^Info/ }), { button: 0 });
  expect(await dialog.findByText(/Cost/)).toBeInTheDocument();
  fireEvent.mouseDown(dialog.getByRole('tab', { name: /^Photos/ }), { button: 0 });
  expect(await dialog.findByText('No photos yet')).toBeInTheDocument();
});

const LONG_REVIEW = 'First line of a test review\nSecond line of a test review';

test('the title and the review preview of a card open the whole review on the Info tab (#441)', async () => {
  fakeApi([{ title: 'Test book', status: 'done', completedDate: TODAY, review: LONG_REVIEW }]);
  openAt('/bucket-list/reading');
  for (const name of ['Test book', 'Read the review: First line of a test review']) {
    const button = await screen.findByRole('button', { name });
    fireEvent.click(button);
    const dialog = within(await screen.findByRole('dialog'));
    expect(dialog.getByRole('tab', { name: 'Info', selected: true })).toBeInTheDocument();
    expect(dialog.getByText(/Second line of a test review/)).toBeInTheDocument();
    expect(dialog.queryByRole('textbox')).toBeNull();
    pressEscape();
    await dialogClosed();
    await waitFor(() => expect(button).toHaveFocus());
  }
});

test('an item that is already done is added with its date, rating and review in one request (#442)', async () => {
  const api = fakeApi();
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Add item');
  type(dialog, 'Title', 'Test book');
  expect(dialog.queryByRole('group', { name: 'Already done' })).toBeNull();
  const box = dialog.getByRole('checkbox', { name: 'Already done' });
  fireEvent.click(box);
  expect(dialog.getByLabelText('Completed date')).toHaveValue(TODAY);
  type(dialog, 'Completed date', '2026-10-01');
  type(dialog, 'Review (optional)', LONG_REVIEW);
  await choose(dialog, 'Overall rating (optional)', '4.5');
  // Unticking and ticking again keeps what was typed.
  fireEvent.click(box);
  expect(dialog.queryByRole('group', { name: 'Already done' })).toBeNull();
  fireEvent.click(box);
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  expect(api.requests).toHaveLength(1);
  expect(api.requests[0]).toMatchObject({
    method: 'POST',
    body: {
      title: 'Test book',
      status: 'done',
      completedDate: '2026-10-01',
      rating: 4.5,
      review: LONG_REVIEW,
    },
  });
});

test('an unticked "Already done" sends nothing about it, and a long review is stopped (#442)', async () => {
  const api = fakeApi();
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Add item');
  type(dialog, 'Title', 'Test book');
  const box = dialog.getByRole('checkbox', { name: 'Already done' });
  fireEvent.click(box);
  type(dialog, 'Review (optional)', '1\n2\n3\n4\n5\n6');
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  expect(await dialog.findByText('Review must be 5 lines or fewer')).toBeInTheDocument();
  expect(api.requests).toEqual([]);
  fireEvent.click(box);
  fireEvent.click(dialog.getByRole('button', { name: 'Save' }));
  await dialogClosed();
  const body = api.requests[0]?.body ?? {};
  for (const field of ['status', 'completedDate', 'rating', 'review']) {
    expect(body).not.toHaveProperty(field);
  }
});

test('"Mark as done" takes a rating and a review in the same request (#442)', async () => {
  const api = fakeApi([{ title: 'Test book' }]);
  openAt('/bucket-list/reading?status=wishlist');
  const dialog = await openDialog('Mark Test book as done');
  await choose(dialog, 'Overall rating (optional)', '3');
  type(dialog, 'Review (optional)', 'A test review');
  fireEvent.click(dialog.getByRole('button', { name: 'Mark as done' }));
  await dialogClosed();
  expect(api.requests).toEqual([
    {
      method: 'PATCH',
      path: '/api/items/1',
      body: { status: 'done', completedDate: TODAY, rating: 3, review: 'A test review' },
    },
  ]);
});

const DONE = { status: 'done', completedDate: TODAY } as const;

test('a failed "Mark as not done" shows a toast and keeps its dialog open to try again (#446)', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
  const api = fakeApi([{ title: 'Test book', ...DONE }]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Mark Test book as not done');
  api.failNext = { status: 500, error: 'A server error occurred' };
  const confirm = dialog.getByRole('button', { name: 'Mark as not done' });
  fireEvent.click(confirm);
  expect(
    await screen.findByText('Test book was not changed: A server error occurred'),
  ).toBeInTheDocument();
  await waitFor(() => expect(confirm).not.toHaveAttribute('aria-disabled'));
  fireEvent.click(confirm);
  await dialogClosed();
  expect(api.items[0]?.status).toBe('wishlist');
});

test('"Mark as not done" on an item that is gone closes its dialog and says so (#446)', async () => {
  const api = fakeApi([
    { title: 'First book', ...DONE },
    { title: 'Second book', ...DONE },
  ]);
  openAt('/bucket-list/reading');
  const dialog = await openDialog('Mark First book as not done');
  api.items = api.items.slice(1);
  api.failNext = { status: 404, error: 'Item not found' };
  fireEvent.click(dialog.getByRole('button', { name: 'Mark as not done' }));
  await dialogClosed();
  expect(await screen.findByText('First book was not changed: Item not found')).toBeInTheDocument();
  await waitFor(() => expect(document.getElementById('item-1')).toBeNull());
  expect(document.getElementById('item-2')).toHaveFocus();
});

for (const [address, focused] of [
  ['/bucket-list/reading', 'item-1'],
  // The card leaves this list, so the next one takes the focus.
  ['/bucket-list/reading?status=done', 'item-2'],
] as const) {
  test(`after "Mark as not done" on ${address} the focus is on ${focused} (#449)`, async () => {
    fakeApi([
      { title: 'First book', ...DONE },
      { title: 'Second book', ...DONE },
    ]);
    openAt(address);
    const dialog = await openDialog('Mark First book as not done');
    fireEvent.click(dialog.getByRole('button', { name: 'Mark as not done' }));
    await dialogClosed();
    await waitFor(() => expect(document.getElementById(focused)).toHaveFocus());
  });
}
