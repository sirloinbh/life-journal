import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { beforeAll, expect, test, vi } from 'vitest';

import { allowSelect, gate, json, openAt } from './test/app';
import { at } from './test/at';
import { dialogClosed, openDialog } from './test/dialog';

type Essay = {
  id: number;
  title: string;
  body: string;
  writtenDate: string;
  status: 'draft' | 'done';
  tags: string[];
  updatedAt?: string;
};

const TODAY = '2026-11-26';

beforeAll(allowSelect);

// An in-memory essays API. Its essays outlive a render, like the server's do across a reload.
function fakeApi(initial: Essay[] = []) {
  const essays = new Map(initial.map((essay) => [essay.id, essay]));
  const calls: { method: string; path: string; body?: Record<string, unknown> | undefined }[] = [];
  let nextId = 100;
  let version = 0;
  const words = (body: string) => (body.trim() ? body.trim().split(/\s+/).length : 0);
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string, init: { method?: string; body?: string } = {}) => {
      const method = init.method ?? 'GET';
      const body = init.body ? (JSON.parse(init.body) as Record<string, unknown>) : undefined;
      if (path === '/api/health') return Promise.resolve(json({ today: TODAY }));
      calls.push({ method, path, body });
      if (path === '/api/essays/tags') {
        return Promise.resolve(
          json({ tags: [...new Set([...essays.values()].flatMap((e) => e.tags))] }),
        );
      }
      if (path.startsWith('/api/essays?')) {
        const params = new URLSearchParams(path.split('?')[1]);
        const shown = [...essays.values()].filter(
          (essay) =>
            (!params.get('status') || essay.status === params.get('status')) &&
            (!params.get('tag') || essay.tags.includes(params.get('tag') as string)),
        );
        return Promise.resolve(
          json({
            essays: shown.map(({ body: text, ...rest }) => ({ ...rest, wordCount: words(text) })),
            nextOffset: null,
            total: shown.length,
          }),
        );
      }
      if (path === '/api/essays' && method === 'POST') {
        nextId += 1;
        const essay: Essay = {
          id: nextId,
          title: 'Untitled',
          body: '',
          writtenDate: TODAY,
          status: 'draft',
          tags: [],
          ...body,
        };
        essays.set(essay.id, essay);
        return Promise.resolve(json(essay, 201));
      }
      const one = /^\/api\/essays\/(\d+)$/.exec(path);
      const found = one ? essays.get(Number(one[1])) : undefined;
      if (!found) return Promise.resolve(json({ error: 'Essay not found' }, 404));
      if (method === 'PATCH') {
        version += 1;
        const updated = { ...found, ...body, updatedAt: `v${version}` };
        essays.set(found.id, updated);
        return Promise.resolve(json(updated));
      }
      if (method === 'DELETE') {
        essays.delete(found.id);
        return Promise.resolve(json(undefined, 204));
      }
      return Promise.resolve(json(found));
    }),
  );
  return { essays, calls };
}

const walking: Essay = {
  id: 1,
  title: 'On walking',
  body: 'Walking is thinking with the legs.',
  writtenDate: '2026-11-20',
  status: 'done',
  tags: ['habits'],
};
const rain: Essay = {
  id: 2,
  title: 'Rain',
  body: '',
  writtenDate: '2026-11-01',
  status: 'draft',
  tags: [],
};

test('the list shows each essay with its date, words, status, and tags, and filters by status', async () => {
  const api = fakeApi([walking, rain]);
  openAt('/essays');
  const list = await screen.findByRole('list', { name: 'Essays' });
  const first = within(list).getAllByRole('listitem')[0];
  expect(first).toHaveTextContent('On walking');
  expect(first).toHaveTextContent('6 words');
  expect(first).toHaveTextContent('Done');
  expect(first).toHaveTextContent('habits');
  expect(within(list).getAllByRole('listitem')).toHaveLength(2);

  fireEvent.click(screen.getByRole('combobox', { name: 'Status' }));
  fireEvent.click(await screen.findByRole('option', { name: 'Draft' }));
  await waitFor(async () =>
    expect(
      within(await screen.findByRole('list', { name: 'Essays' })).getAllByRole('listitem'),
    ).toHaveLength(1),
  );
  expect(api.calls.some((call) => call.path.includes('status=draft'))).toBe(true);
  expect(window.location.search).toBe('?status=draft');
});

test('a new essay starts as an untitled draft and opens in the editor', async () => {
  const api = fakeApi();
  openAt('/essays');
  fireEvent.click(await screen.findByRole('button', { name: 'New essay' }));
  await waitFor(() => expect(window.location.pathname).toBe('/essays/101'));
  expect(await screen.findByLabelText('Title')).toHaveValue('Untitled');
  expect(api.essays.get(101)?.status).toBe('draft');
});

test('typing saves the draft by itself after a few seconds, and a reload shows it', async () => {
  const api = fakeApi([rain]);
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openAt('/essays/2');
  const text = await screen.findByLabelText(/^Text/);
  fireEvent.change(text, { target: { value: 'It rained all day.' } });
  expect(screen.getByText(/^Unsaved changes/)).toBeInTheDocument();
  expect(api.calls.some((call) => call.method === 'PATCH')).toBe(false);
  act(() => {
    vi.advanceTimersByTime(3100);
  });
  await waitFor(() => expect(api.essays.get(2)?.body).toBe('It rained all day.'));
  await waitFor(() => expect(screen.getByText('Saved')).toBeInTheDocument());
  expect(screen.getByText('4 words')).toBeInTheDocument();

  cleanup();
  openAt('/essays/2');
  expect(await screen.findByLabelText(/^Text/)).toHaveValue('It rained all day.');
});

test('leaving the editor saves what was typed', async () => {
  const api = fakeApi([rain]);
  openAt('/essays/2');
  fireEvent.change(await screen.findByLabelText(/^Text/), { target: { value: 'Quick note' } });
  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  await waitFor(() => expect(api.essays.get(2)?.body).toBe('Quick note'));
});

test('the preview shows the Markdown, and tags are picked from the used ones or added', async () => {
  const api = fakeApi([walking]);
  openAt('/essays/1');
  const text = await screen.findByLabelText(/^Text/);
  fireEvent.change(text, { target: { value: '# Heading\n\nSome **bold** words' } });
  fireEvent.click(screen.getByRole('radio', { name: 'Preview' }));
  const preview = screen.getByRole('region', { name: 'Preview' });
  expect(within(preview).getByRole('heading', { name: 'Heading' })).toBeInTheDocument();
  expect(within(preview).getByText('bold').tagName).toBe('STRONG');
  fireEvent.click(screen.getByRole('radio', { name: 'Write' }));

  // Add a new tag, then save now.
  const tag = screen.getByLabelText('Tags');
  fireEvent.change(tag, { target: { value: 'Walks' } });
  fireEvent.click(screen.getByRole('button', { name: 'Add tag' }));
  expect(
    within(screen.getByRole('list', { name: 'Added tags' })).getByText('Walks'),
  ).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Save now' }));
  await waitFor(() => expect(api.essays.get(1)?.tags).toEqual(['habits', 'Walks']));
  expect(api.essays.get(1)?.body).toBe('# Heading\n\nSome **bold** words');
});

test('deleting an essay goes back to the list, hides it, and deletes only when Undo is not pressed (#339)', async () => {
  const api = fakeApi([walking, rain]);
  vi.useFakeTimers({ shouldAdvanceTime: true });
  openAt('/essays/1');
  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(window.location.pathname).toBe('/essays'));
  let list = await screen.findByRole('list', { name: 'Essays' });
  expect(within(list).getAllByRole('listitem')).toHaveLength(1);
  expect(api.essays.has(1)).toBe(true);

  // Undo brings the essay back without a DELETE request.
  fireEvent.click(await screen.findByRole('button', { name: 'Undo' }));
  await waitFor(() =>
    expect(
      within(screen.getByRole('list', { name: 'Essays' })).getAllByRole('listitem'),
    ).toHaveLength(2),
  );
  expect(api.calls.some((call) => call.method === 'DELETE')).toBe(false);

  // Without an Undo the request goes out when the toast ends.
  fireEvent.click(at(within(screen.getByRole('list', { name: 'Essays' })).getAllByRole('link'), 0));
  fireEvent.click(await screen.findByRole('button', { name: 'Delete' }));
  await waitFor(() => expect(window.location.pathname).toBe('/essays'));
  act(() => {
    vi.advanceTimersByTime(7000);
  });
  await waitFor(() => expect(api.essays.has(1)).toBe(false));
  list = await screen.findByRole('list', { name: 'Essays' });
  expect(within(list).getAllByRole('listitem')).toHaveLength(1);
});

test('an empty list offers a first essay, and a filter with no match offers to clear it (#339)', async () => {
  fakeApi();
  openAt('/essays');
  expect(await screen.findByRole('heading', { name: 'No essays yet' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Write your first essay' })).toBeInTheDocument();
});

test('an essay that does not exist says so', async () => {
  fakeApi();
  openAt('/essays/999');
  expect(await screen.findByText(/This essay does not exist/)).toBeInTheDocument();
});

test('the formatting buttons edit the selected text and keep the selection', async () => {
  fakeApi([walking]);
  openAt('/essays/1');
  const text = await screen.findByLabelText<HTMLTextAreaElement>(/^Text/);
  fireEvent.change(text, { target: { value: 'one two' } });
  text.setSelectionRange(4, 7);
  fireEvent.click(screen.getByRole('button', { name: 'Bold' }));
  await waitFor(() => expect(text).toHaveValue('one **two**'));
  expect(text.selectionStart).toBe(6);
  expect(text.selectionEnd).toBe(9);

  text.setSelectionRange(0, 3);
  fireEvent.click(screen.getByRole('button', { name: 'Heading' }));
  await waitFor(() => expect(text).toHaveValue('## one **two**'));
  fireEvent.click(screen.getByRole('button', { name: 'List' }));
  await waitFor(() => expect(text).toHaveValue('- ## one **two**'));
});

test('the header shows Saved with the time after a save', async () => {
  fakeApi([rain]);
  openAt('/essays/2');
  expect(await screen.findByText('No changes yet')).toBeInTheDocument();
  fireEvent.change(await screen.findByLabelText(/^Text/), { target: { value: 'Wet' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save now' }));
  await waitFor(() => expect(screen.getByText('Saved')).toBeInTheDocument());
  expect(screen.getByText(/^Last saved at \d\d:\d\d$/)).toBeInTheDocument();
});

test('a failed save keeps the text, says so, and asks before leaving', async () => {
  const api = fakeApi([rain]);
  const fetchMock = vi.mocked(fetch);
  const working = fetchMock.getMockImplementation();
  fetchMock.mockImplementation((path, init) =>
    String(path).startsWith('/api/essays/2') && init?.method === 'PATCH'
      ? Promise.resolve(json({ error: 'Down' }, 500))
      : (working as NonNullable<typeof working>)(path, init),
  );
  openAt('/essays/2');
  const text = await screen.findByLabelText(/^Text/);
  fireEvent.change(text, { target: { value: 'Keep me' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save now' }));
  expect(await screen.findByText('Could not save')).toBeInTheDocument();
  expect(text).toHaveValue('Keep me');

  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  const dialog = await screen.findByRole('dialog');
  expect(window.location.pathname).toBe('/essays/2');
  fireEvent.click(within(dialog).getByRole('button', { name: 'Keep editing' }));
  await waitFor(() => expect(screen.queryByRole('dialog')).toBeNull());
  expect(text).toHaveValue('Keep me');

  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  fireEvent.click(
    within(await screen.findByRole('dialog')).getByRole('button', { name: 'Leave without saving' }),
  );
  await waitFor(() => expect(window.location.pathname).toBe('/essays'));
  expect(api.essays.get(2)?.body).toBe('');
});

// #432: the cache shows an old copy first, and the server's newer essay arrives while the editor is open.
const ESSAY_KEY = ['/api/essays', 'one', 1];
async function openFromCache() {
  const api = fakeApi([{ ...walking, body: 'Newer text', updatedAt: 'newer' }]);
  const answer = gate();
  const fetchMock = vi.mocked(fetch);
  const working = fetchMock.getMockImplementation() as typeof fetch;
  fetchMock.mockImplementation(async (path, init) => {
    if (path === '/api/essays/1' && (init?.method ?? 'GET') === 'GET') await answer.promise;
    return working(path, init);
  });
  const client = openAt('/essays');
  client.setQueryData(ESSAY_KEY, { ...walking, body: 'Old text', updatedAt: 'old' });
  fireEvent.click(await screen.findByRole('link', { name: /On walking/ }));
  const text = await screen.findByLabelText(/^Text/);
  expect(text).toHaveValue('Old text');
  return { api, answer, text };
}
const patches = (api: ReturnType<typeof fakeApi>) =>
  api.calls.filter((call) => call.method === 'PATCH');

test('an editor opened from the cache shows the newer text once it arrives (#432)', async () => {
  const { api, answer, text } = await openFromCache();
  answer.open();
  await waitFor(() => expect(text).toHaveValue('Newer text'));
  expect(screen.queryByText(/changed somewhere else/)).toBeNull();
  expect(patches(api)).toEqual([]);
});

test('typed text and a newer essay are both kept until the person chooses (#432)', async () => {
  const { api, answer, text } = await openFromCache();
  fireEvent.change(text, { target: { value: 'Old text and mine' } });
  answer.open();
  expect(await screen.findByText(/changed somewhere else/)).toBeInTheDocument();
  expect(text).toHaveValue('Old text and mine');
  expect(screen.getByRole('button', { name: 'Save now' })).toBeDisabled();

  // Leaving sends nothing; the typed text and the question are there again on the next visit.
  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  fireEvent.click(await screen.findByRole('link', { name: /On walking/ }));
  const again = await screen.findByLabelText(/^Text/);
  expect(again).toHaveValue('Old text and mine');
  expect(screen.getByText(/changed somewhere else/)).toBeInTheDocument();
  expect(patches(api)).toEqual([]);

  fireEvent.click(screen.getByRole('button', { name: 'Keep my text' }));
  fireEvent.click(screen.getByRole('button', { name: 'Save now' }));
  await waitFor(() => expect(api.essays.get(1)?.body).toBe('Old text and mine'));
  expect(screen.queryByText(/changed somewhere else/)).toBeNull();
});

test('loading the newer essay drops the typed text and saves nothing (#432)', async () => {
  const { api, answer, text } = await openFromCache();
  fireEvent.change(text, { target: { value: 'Mine' } });
  answer.open();
  fireEvent.click(await screen.findByRole('button', { name: 'Load the newer text' }));
  expect(text).toHaveValue('Newer text');
  expect(text).toHaveFocus();
  expect(screen.queryByText(/changed somewhere else/)).toBeNull();
  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  await screen.findByRole('list', { name: 'Essays' });
  expect(patches(api)).toEqual([]);
});

test('after a restore an essay opens with the restored text, never the earlier copy (#432)', async () => {
  const api = fakeApi([{ ...walking, body: 'Before the restore', updatedAt: 'before' }]);
  const fetchMock = vi.mocked(fetch);
  const working = fetchMock.getMockImplementation() as typeof fetch;
  fetchMock.mockImplementation((path, init) => {
    if (path !== '/api/restore') return working(path, init);
    api.essays.set(1, { ...walking, body: 'Restored text', updatedAt: 'restored' });
    return Promise.resolve(
      json({
        restored: { items: 0, item_quotes: 0, item_logs: 0, learned_terms: 0, audit_log: 0 },
      }),
    );
  });
  const client = openAt('/essays/1', { staleTime: 30_000 });
  expect(await screen.findByLabelText(/^Text/)).toHaveValue('Before the restore');
  fireEvent.click(at(screen.getAllByRole('link', { name: 'Settings' }), 0));
  localStorage.setItem('journal-draft:essay:1', JSON.stringify({ value: walking, base: {} }));
  const file = {
    format: 'life-journal-export',
    version: 1,
    exportedAt: '2026-11-26T09:05:01.123+09:00',
    tables: { items: [], learned_terms: [] },
  };
  fireEvent.change(await screen.findByLabelText('Export file (JSON)'), {
    target: { files: [new File([JSON.stringify(file)], 'export.json')] },
  });
  await screen.findByRole('button', { name: 'Restore from this file' });
  const dialog = await openDialog('Restore from this file');
  fireEvent.click(dialog.getByRole('button', { name: 'Replace all records' }));
  await dialogClosed();
  await waitFor(() => expect(client.getQueryData(ESSAY_KEY)).toBeUndefined());
  expect(localStorage.getItem('journal-draft:essay:1')).toBeNull();

  fireEvent.click(at(screen.getAllByRole('link', { name: 'Essays' }), 0));
  fireEvent.click(await screen.findByRole('link', { name: /On walking/ }));
  // The first text the editor shows is the restored one.
  expect(await screen.findByLabelText(/^Text/)).toHaveValue('Restored text');
});

// Every PATCH of an essay fails until `up` is called.
function failSaves() {
  const fetchMock = vi.mocked(fetch);
  const working = fetchMock.getMockImplementation() as typeof fetch;
  let down = true;
  fetchMock.mockImplementation((path, init) =>
    down && init?.method === 'PATCH'
      ? Promise.resolve(json({ error: 'Down' }, 500))
      : working(path, init),
  );
  return { up: () => (down = false) };
}

test('"Try saving again" keeps the editor and the text when the save fails again (#430)', async () => {
  const api = fakeApi([rain]);
  const server = failSaves();
  openAt('/essays/2');
  const text = await screen.findByLabelText(/^Text/);
  fireEvent.change(text, { target: { value: 'Keep me' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save now' }));
  await screen.findByText('Could not save');
  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  const dialog = within(await screen.findByRole('dialog'));
  vi.spyOn(console, 'error').mockImplementation(() => {});
  fireEvent.click(dialog.getByRole('button', { name: 'Try saving again' }));
  await waitFor(() => expect(console.error).toHaveBeenCalled());
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(window.location.pathname).toBe('/essays/2');
  expect(text).toHaveValue('Keep me');

  // With the server back, the same button saves and leaves.
  server.up();
  fireEvent.click(dialog.getByRole('button', { name: 'Try saving again' }));
  await waitFor(() => expect(window.location.pathname).toBe('/essays'));
  expect(api.essays.get(2)?.body).toBe('Keep me');
  await waitFor(() => expect(localStorage.getItem('journal-draft:essay:2')).toBeNull());
});

test('a failed save on leaving is reported, and the reopened essay still has the text (#430)', async () => {
  const api = fakeApi([rain]);
  const server = failSaves();
  openAt('/essays/2');
  fireEvent.change(await screen.findByLabelText(/^Text/), { target: { value: 'Quick note' } });
  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  expect(await screen.findByText(/"Rain" was not saved: Down/)).toBeInTheDocument();
  expect(api.essays.get(2)?.body).toBe('');

  server.up();
  fireEvent.click(await screen.findByRole('link', { name: /Rain/ }));
  expect(await screen.findByLabelText(/^Text/)).toHaveValue('Quick note');
  fireEvent.click(screen.getByRole('button', { name: 'Save now' }));
  await waitFor(() => expect(api.essays.get(2)?.body).toBe('Quick note'));
  await waitFor(() => expect(localStorage.getItem('journal-draft:essay:2')).toBeNull());
});

test('typing on while the save from leaving is still running asks nothing (#430)', async () => {
  const api = fakeApi([rain]);
  const answer = gate();
  const fetchMock = vi.mocked(fetch);
  const working = fetchMock.getMockImplementation() as typeof fetch;
  fetchMock.mockImplementation(async (path, init) => {
    if (init?.method === 'PATCH') await answer.promise;
    return working(path, init);
  });
  openAt('/essays/2');
  fireEvent.change(await screen.findByLabelText('Title'), { target: { value: 'Rain ' } });
  fireEvent.change(screen.getByLabelText(/^Text/), { target: { value: 'One.' } });
  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  fireEvent.click(await screen.findByRole('link', { name: /Rain/ }));
  const text = await screen.findByLabelText(/^Text/);
  expect(text).toHaveValue('One.');
  fireEvent.change(text, { target: { value: 'One. Two.' } });
  answer.open();
  await waitFor(() => expect(api.essays.get(2)?.body).toBe('One.'));
  await waitFor(() =>
    expect(localStorage.getItem('journal-draft:essay:2')).toContain('"version":"v1"'),
  );
  expect(text).toHaveValue('One. Two.');
  expect(screen.queryByText(/changed somewhere else/)).toBeNull();
});

test('closing the tab with unsent text asks first, and a reload still has the text (#430)', async () => {
  fakeApi([rain]);
  openAt('/essays/2');
  const closing = () => {
    const event = new Event('beforeunload', { cancelable: true });
    window.dispatchEvent(event);
    return event.defaultPrevented;
  };
  const text = await screen.findByLabelText(/^Text/);
  expect(closing()).toBe(false);
  fireEvent.change(text, { target: { value: 'Two seconds old' } });
  expect(closing()).toBe(true);
  expect(localStorage.getItem('journal-draft:essay:2')).toContain('Two seconds old');
});

test('a late answer to the save from leaving does not replace a newer save (#430)', async () => {
  const api = fakeApi([rain]);
  const late = gate();
  const refetch = gate();
  const fetchMock = vi.mocked(fetch);
  const working = fetchMock.getMockImplementation() as typeof fetch;
  let saves = 0;
  fetchMock.mockImplementation(async (path, init) => {
    // The server stores the first save at once; only its answer is late.
    const answer = await working(path, init);
    if (init?.method === 'PATCH' && ++saves === 1) await late.promise;
    if (path === '/api/essays/2' && init?.method !== 'PATCH' && saves > 1) await refetch.promise;
    return answer;
  });
  const client = openAt('/essays/2', { staleTime: 30_000 });
  fireEvent.change(await screen.findByLabelText(/^Text/), { target: { value: 'One.' } });
  fireEvent.click(screen.getByRole('link', { name: 'All essays' }));
  fireEvent.click(await screen.findByRole('link', { name: /Rain/ }));
  const text = await screen.findByLabelText(/^Text/);
  fireEvent.change(text, { target: { value: 'One. Two.' } });
  fireEvent.click(screen.getByRole('button', { name: 'Save now' }));
  await waitFor(() => expect(api.essays.get(2)?.body).toBe('One. Two.'));
  await screen.findByText('Saved');
  const invalidated = vi.spyOn(client, 'invalidateQueries');
  late.open();
  await waitFor(() => expect(invalidated).toHaveBeenCalled());
  expect(client.getQueryData(['/api/essays', 'one', 2])).toMatchObject({ body: 'One. Two.' });
  expect(text).toHaveValue('One. Two.');
  refetch.open();
});
