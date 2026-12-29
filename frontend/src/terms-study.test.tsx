import { act, cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { expect, test, vi } from 'vitest';

import { json, openAt } from './test/app';
import { sidebarMenu } from './test/menu';

// The terms are a lazy chunk and the domains are static data (#327); the test stands in for both, so each test
// decides which terms the chunk holds.
const mocked = vi.hoisted(() => ({
  terms: [] as { id: string; domain: string }[],
  domains: [] as { key: string; label: string }[],
  loaded: [] as string[],
}));
vi.mock('./term-data', () => ({
  get TERM_DOMAINS() {
    return mocked.domains;
  },
  loadDomainTerms: (key: string) => {
    mocked.loaded.push(key);
    return Promise.resolve(mocked.terms.filter((term) => term.domain === key));
  },
}));

// `original` comes only when it differs from the name; Montage's copy checks the screen still
// prints the name once if the server sends one (#147).
const TERMS = [
  { id: 'wine-tannin', domain: 'wine', term: 'Tannin', meaning: 'An astringent compound' },
  {
    id: 'wine-terroir',
    domain: 'wine',
    term: 'Terroir',
    original: 'Le terroir',
    meaning: 'The growing environment',
  },
  {
    id: 'movie-montage',
    domain: 'movie',
    term: 'Montage',
    original: 'Montage',
    meaning: 'Editing',
  },
  { id: 'opera-aria', domain: 'opera', term: 'Aria', meaning: 'A solo song' },
  { id: 'musical-number', domain: 'musical', term: 'Number', meaning: 'A song' },
];

// An in-memory API. Its learned marks outlive a render, like the server's do across a reload.
function fakeApi() {
  const api = {
    learned: new Set<string>(),
    requests: [] as { method: string; path: string }[],
    failNext: null as { status: number; error: string } | null,
    failList: false,
    changeGate: null as Promise<void> | null,
    holdNextList: null as Promise<void> | null,
    // Set once the screen has read the body of a held list, so a test knows that answer arrived.
    heldListRead: false,
    lists: 0,
    get terms() {
      return mocked.terms;
    },
    set terms(terms: typeof mocked.terms) {
      mocked.terms = terms;
    },
    get domains() {
      return mocked.domains;
    },
    set domains(domains: typeof mocked.domains) {
      mocked.domains = domains;
    },
  };
  mocked.terms = [...TERMS];
  mocked.loaded = [];
  mocked.domains = [
    { key: 'wine', label: 'Wine' },
    { key: 'movie', label: 'Movie' },
    { key: 'opera', label: 'Opera' },
    { key: 'musical', label: 'Musical' },
  ];
  vi.stubGlobal(
    'fetch',
    vi.fn(async (path: string, init: { method?: string } = {}) => {
      const method = init.method ?? 'GET';
      if (path === '/api/health') return json({ today: '2026-11-02' });
      if (path === '/api/settings')
        return json({
          settings: { timeZone: 'Asia/Seoul', weightUnit: 'kg', currency: 'KRW' },
          saved: true,
        });
      if (method === 'GET') {
        if (api.failList) return json({ error: 'A server error occurred' }, 500);
        // A held list answers with what was true when it was asked.
        const answer = json({ learned: [...api.learned] });
        api.lists++;
        const hold = api.holdNextList;
        api.holdNextList = null;
        if (!hold) return answer;
        await hold;
        const read = answer.json.bind(answer);
        answer.json = async () => {
          const body: unknown = await read();
          api.heldListRead = true;
          return body;
        };
        return answer;
      }
      api.requests.push({ method, path });
      if (api.changeGate) await api.changeGate;
      if (api.failNext) {
        const { status, error } = api.failNext;
        api.failNext = null;
        return json({ error }, status);
      }
      const id = path.split('/')[3] ?? '';
      if (method === 'PUT') api.learned.add(id);
      else api.learned.delete(id);
      return json(undefined, 204);
    }),
  );
  return api;
}

const box = (name: string) => screen.findByRole('checkbox', { name });

test('the main menu leads to the first domain', async () => {
  fakeApi();
  openAt('/');
  const menu = sidebarMenu();
  fireEvent.click(within(menu).getByRole('link', { name: 'Study terms' }));
  expect(await screen.findByRole('heading', { level: 1, name: 'Study terms' })).toBeInTheDocument();
  expect(await screen.findByRole('heading', { level: 2, name: /Tannin/ })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/terms/wine');
});

test('an unknown domain in the address goes to the first domain', async () => {
  fakeApi();
  openAt('/terms/no-such-domain');
  expect(await screen.findByRole('heading', { level: 2, name: /Tannin/ })).toBeInTheDocument();
  expect(window.location.pathname).toBe('/terms/wine');
});

test('a domain shows only its own terms, with the original word and meaning', async () => {
  fakeApi();
  openAt('/terms/wine');
  expect(await screen.findByRole('heading', { level: 2, name: /Tannin/ })).toHaveTextContent(
    /^Tannin$/,
  );
  expect(screen.getByRole('heading', { level: 2, name: /Terroir/ })).toHaveTextContent(
    /^TerroirLe terroir$/,
  );
  expect(screen.getByText('An astringent compound')).toBeInTheDocument();
  expect(screen.queryByText('Aria')).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Opera' }));
  expect(await screen.findByRole('heading', { level: 2, name: /Aria/ })).toBeInTheDocument();
  expect(screen.queryByText('Tannin')).not.toBeInTheDocument();
  expect(window.location.pathname).toBe('/terms/opera');
});

// #73 fills three domains on the stage and screen; each shows its own terms only.
test.each([
  ['movie', 'Movie', 'Montage'],
  ['opera', 'Opera', 'Aria'],
  ['musical', 'Musical', 'Number'],
])('the %s domain shows its own term', async (key, label, term) => {
  fakeApi();
  openAt('/terms/wine');
  await box('Tannin learned');
  fireEvent.click(screen.getByRole('link', { name: label }));
  expect(
    await screen.findByRole('heading', { level: 2, name: new RegExp(term) }),
  ).toBeInTheDocument();
  const others = ['Tannin', 'Montage', 'Aria', 'Number'].filter((name) => name !== term);
  for (const name of others) {
    expect(
      screen.queryByRole('heading', { level: 2, name: new RegExp(name) }),
    ).not.toBeInTheDocument();
  }
  expect(window.location.pathname).toBe(`/terms/${key}`);
});

test.each([
  ['the term', 'Terroir'],
  ['the original word in any case', 'lE TERR'],
  ['the meaning', 'growing'],
  ['a word with spaces around it', '  Terroir  '],
])('search finds a term by %s', async (_name, search) => {
  fakeApi();
  openAt('/terms/wine');
  await box('Tannin learned');
  fireEvent.change(screen.getByLabelText('Search terms'), { target: { value: search } });
  expect(screen.getByRole('heading', { level: 2, name: /Terroir/ })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { level: 2, name: /Tannin/ })).not.toBeInTheDocument();
});

test('a search without results says so, and another domain starts without the search', async () => {
  fakeApi();
  openAt('/terms/wine');
  await box('Tannin learned');
  // A term of another domain is not a result here.
  fireEvent.change(screen.getByLabelText('Search terms'), { target: { value: 'Aria' } });
  expect(screen.getByText('No results')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Opera' }));
  expect(await screen.findByLabelText('Search terms')).toHaveValue('');
  expect(screen.getByRole('heading', { level: 2, name: /Aria/ })).toBeInTheDocument();
});

test('a learned mark stays after a reload and can be taken back', async () => {
  const api = fakeApi();
  openAt('/terms/wine');
  fireEvent.click(await box('Tannin learned'));
  await waitFor(async () => expect(await box('Tannin learned')).toBeChecked());
  expect(api.requests).toEqual([{ method: 'PUT', path: '/api/terms/wine-tannin/learned' }]);
  expect(screen.getByText('Wine · 1/2 terms learned')).toBeInTheDocument();

  cleanup();
  openAt('/terms/wine');
  expect(await box('Tannin learned')).toBeChecked();
  expect(await box('Terroir learned')).not.toBeChecked();

  fireEvent.click(await box('Tannin learned'));
  await waitFor(async () => expect(await box('Tannin learned')).not.toBeChecked());
  expect(api.requests.at(-1)).toEqual({
    method: 'DELETE',
    path: '/api/terms/wine-tannin/learned',
  });
  expect(screen.getByText('Wine · 0/2 terms learned')).toBeInTheDocument();
});

test('a failed mark shows the message and leaves the box as it was', async () => {
  const api = fakeApi();
  openAt('/terms/wine');
  const tannin = await box('Tannin learned');
  api.failNext = { status: 500, error: 'A server error occurred' };
  fireEvent.click(tannin);
  expect(await screen.findByText('Tannin: A server error occurred')).toBeInTheDocument();
  expect(tannin).not.toBeChecked();
  fireEvent.click(tannin);
  await waitFor(() => expect(tannin).toBeChecked());
  await waitFor(() => expect(screen.queryByText('Tannin: A server error occurred')).toBeNull());
});

test('a mark failing after a move to another domain names its term there', async () => {
  const api = fakeApi();
  let open = () => {};
  api.changeGate = new Promise((resolve) => {
    open = resolve;
  });
  api.failNext = { status: 500, error: 'A server error occurred' };
  openAt('/terms/wine');
  fireEvent.click(await box('Tannin learned'));
  fireEvent.click(screen.getByRole('link', { name: 'Opera' }));
  await box('Aria learned');
  await act(async () => {
    open();
    await api.changeGate;
  });
  expect(await screen.findByText('Tannin: A server error occurred')).toBeInTheDocument();
});

test('more clicks during a mark on its way send nothing and keep the keyboard focus', async () => {
  const api = fakeApi();
  let open = () => {};
  api.changeGate = new Promise((resolve) => {
    open = resolve;
  });
  openAt('/terms/wine');
  const tannin = await box('Tannin learned');
  tannin.focus();
  fireEvent.click(tannin);
  fireEvent.click(tannin);
  // A mutation starts its request a microtask after the click (#158), so let that happen first.
  await act(async () => {});
  expect(api.requests).toHaveLength(1);
  expect(tannin).toBeEnabled();
  expect(tannin).toHaveFocus();
  await act(async () => {
    open();
    await api.changeGate;
  });
  await waitFor(() => expect(tannin).toBeChecked());
  expect(api.requests).toHaveLength(1);
});

// The terms are the app's own chunk, so a 404 means the server does not know a term this build still shows
// (a newer or older deploy): the message names it and the learned ids are read again.
test('a term the server does not know is reported and the learned ids are read again', async () => {
  const api = fakeApi();
  openAt('/terms/wine');
  const tannin = await box('Tannin learned');
  api.failNext = { status: 404, error: 'Term not found' };
  fireEvent.click(tannin);
  expect(await screen.findByText('Tannin: Term not found')).toBeInTheDocument();
  await waitFor(() => expect(api.lists).toBe(2));
  expect(tannin).not.toBeChecked();
});

test('a mark confirmed during a list on its way keeps both the mark and the refresh', async () => {
  const api = fakeApi();
  openAt('/terms/wine');
  const tannin = await box('Tannin learned');
  const terroir = await box('Terroir learned');
  let open = () => {};
  api.holdNextList = new Promise((resolve) => {
    open = resolve;
  });
  api.failNext = { status: 404, error: 'Term not found' };
  fireEvent.click(tannin);
  expect(await screen.findByText('Tannin: Term not found')).toBeInTheDocument();

  // The held list was read before this mark, so the mark asks for a newer one.
  fireEvent.click(terroir);
  await waitFor(() => expect(api.lists).toBe(3));
  expect(await box('Terroir learned')).toBeChecked();
  expect(api.heldListRead).toBe(false);

  // #154: wait until the screen has read the stale answer and let it settle before checking that
  // it changed nothing.
  open();
  await waitFor(() => expect(api.heldListRead).toBe(true));
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
  });
  expect(await box('Terroir learned')).toBeChecked();
  expect(screen.getByText('Wine · 1/2 terms learned')).toBeInTheDocument();
});

test('a message about a mark goes away on another domain', async () => {
  const api = fakeApi();
  openAt('/terms/wine');
  const tannin = await box('Tannin learned');
  api.failNext = { status: 500, error: 'A server error occurred' };
  fireEvent.click(tannin);
  expect(await screen.findByText('Tannin: A server error occurred')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('link', { name: 'Opera' }));
  await box('Aria learned');
  await waitFor(() => expect(screen.queryByText('Tannin: A server error occurred')).toBeNull());
});

test('a failed list can be tried again', async () => {
  const api = fakeApi();
  api.failList = true;
  openAt('/terms/wine');
  expect(await screen.findByText('A server error occurred')).toBeInTheDocument();
  api.failList = false;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  expect(await screen.findByRole('heading', { level: 2, name: /Tannin/ })).toBeInTheDocument();
});

test('a failed refresh keeps the terms on screen, says so, and can be tried again', async () => {
  const api = fakeApi();
  openAt('/terms/wine');
  const tannin = await box('Tannin learned');
  api.failNext = { status: 404, error: 'Term not found' };
  api.failList = true;
  fireEvent.click(tannin);
  expect(await screen.findByText('Tannin: Term not found')).toBeInTheDocument();
  expect(
    (await screen.findByText('A server error occurred')).closest('[role="alert"]'),
  ).not.toBeNull();
  expect(await box('Terroir learned')).toBeInTheDocument();

  api.failList = false;
  fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
  await waitFor(() => expect(screen.queryByText('A server error occurred')).toBeNull());
  expect(screen.queryByRole('button', { name: 'Try again' })).toBeNull();
});

// #151: a server with no domains has no tab to open, so the page says so instead of going blank.
test.each(['/terms', '/terms/wine'])('no domains at %s shows an empty state', async (path) => {
  const api = fakeApi();
  api.domains = [];
  api.terms = [];
  openAt(path);
  expect(await screen.findByText('No terms yet')).toBeInTheDocument();
  expect(screen.getByRole('heading', { level: 1, name: 'Study terms' })).toBeInTheDocument();
  expect(window.location.pathname).toBe(path);
});

// #147: an original name that only repeats the term is not printed a second time.
test('a term card reads its name once when the original is the same', async () => {
  fakeApi();
  openAt('/terms/movie');
  expect(await screen.findByRole('heading', { level: 2, name: /Montage/ })).toHaveTextContent(
    /^Montage$/,
  );
});

// #327: a domain's terms are a separate chunk, loaded when its tab opens and kept for the visit.
test('a domain chunk is loaded when its tab opens, and only once', async () => {
  fakeApi();
  openAt('/terms/wine');
  await box('Tannin learned');
  expect(mocked.loaded).toEqual(['wine']);
  fireEvent.click(screen.getByRole('link', { name: 'Opera' }));
  await box('Aria learned');
  fireEvent.click(screen.getByRole('link', { name: 'Wine' }));
  await box('Tannin learned');
  expect(mocked.loaded).toEqual(['wine', 'opera']);
});
