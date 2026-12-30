import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeAll, expect, test, vi } from 'vitest';

import { App } from './app';
import { preloadPages } from './pages';
import { findLive } from './test/live';
import { sidebarMenu } from './test/menu';

// The pages are lazy chunks (#328); load them once so each test sees a page the moment it navigates.
beforeAll(async () => {
  await preloadPages();
}, 60_000);

// The start page is the book report, which reads the report of the week too: that answer is a 404 (no report).
const health = (body: object, status = 200) =>
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string) =>
      Promise.resolve(
        path.startsWith('/api/book-reports/')
          ? new Response(JSON.stringify({ error: 'Book report not found' }), { status: 404 })
          : new Response(JSON.stringify(body), { status }),
      ),
    ),
  );

test('shows the server date from /api/health on the overview', async () => {
  health({ today: '2026-10-26' });
  window.history.replaceState(null, '', '/dashboard');
  render(<App />);
  expect(screen.getByRole('heading', { level: 1, name: 'Dashboard' })).toBeInTheDocument();
  expect(await screen.findByText('Server connected · 2026-10-26')).toBeInTheDocument();
});

test('reports a server error as an alert', async () => {
  health({ error: 'Cannot connect to the database' }, 503);
  render(<App />);
  expect(await findLive('alert')).toHaveTextContent('Cannot connect to the database');
});

test('a server that cannot be reached says so', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() => Promise.reject(new TypeError('Failed to fetch'))),
  );
  render(<App />);
  expect(await findLive('alert')).toHaveTextContent('Cannot reach the server');
});

test.each([502, 504])('a proxy error page (HTML %i) shows its status', async (status) => {
  vi.stubGlobal(
    'fetch',
    vi.fn(() =>
      Promise.resolve(
        new Response(`<html><body>${status} Bad Gateway</body></html>`, {
          status,
          headers: { 'content-type': 'text/html' },
        }),
      ),
    ),
  );
  render(<App />);
  expect(await findLive('alert')).toHaveTextContent(
    `Cannot check the server status (HTTP ${status})`,
  );
});

test('a 200 answer without the date is not reported as connected', async () => {
  health({});
  render(<App />);
  expect(await findLive('alert')).toHaveTextContent(/^Cannot check the server status$/);
  expect(screen.queryByText(/Server connected/)).toBeNull();
});

test('a failed health check shows the offline state instead of the page content (#339)', async () => {
  health({});
  render(<App />);
  expect(await screen.findByText('The server cannot be reached')).toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Check again' })).toBeInTheDocument();
});

test('each page has its own address and is marked in the main menu', async () => {
  health({ today: '2026-10-26' });
  render(<App />);
  const menu = sidebarMenu();
  fireEvent.click(within(menu).getByRole('link', { name: 'Settings' }));
  expect(window.location.pathname).toBe('/settings');
  expect(await screen.findByRole('heading', { level: 1, name: 'Settings' })).toBeInTheDocument();
  expect(within(menu).getByRole('link', { name: 'Settings' })).toHaveAttribute(
    'aria-current',
    'page',
  );
});

test('the settings page sends feedback to /api/feedback with the page path (#1328)', async () => {
  const fetchFake = vi.fn((path: string, _init?: RequestInit) =>
    Promise.resolve(
      path === '/api/feedback'
        ? new Response(JSON.stringify({ id: 1 }), { status: 201 })
        : path.startsWith('/api/book-reports/')
          ? new Response(JSON.stringify({ error: 'Book report not found' }), { status: 404 })
          : new Response(JSON.stringify({ today: '2026-10-26' })),
    ),
  );
  vi.stubGlobal('fetch', fetchFake);
  window.history.replaceState(null, '', '/settings');
  render(<App />);
  fireEvent.click(await screen.findByRole('button', { name: 'Send feedback' }));
  const dialog = within(await screen.findByRole('dialog'));
  fireEvent.change(dialog.getByRole('textbox'), { target: { value: 'Add a dark chart' } });
  fireEvent.click(dialog.getByRole('button', { name: 'Send' }));
  expect(await dialog.findByText(/sent/i)).toBeInTheDocument();
  const call = fetchFake.mock.calls.find(([path]) => path === '/api/feedback');
  expect(call).toBeDefined();
  expect(JSON.parse(String(call?.[1]?.body))).toEqual({
    category: 'idea',
    message: 'Add a dark chart',
    path: '/settings',
  });
});

// The server of the book report: the health check and no report in any week.
const bookReportApi = () =>
  vi.stubGlobal(
    'fetch',
    vi.fn((path: string) =>
      Promise.resolve(
        path === '/api/health'
          ? new Response(JSON.stringify({ today: '2026-10-26' }))
          : new Response(JSON.stringify({ error: 'Not found' }), { status: 404 }),
      ),
    ),
  );

test('an unknown address falls back to the book report, the start page', async () => {
  bookReportApi();
  window.history.replaceState(null, '', '/no-such-page');
  render(<App />);
  expect(await screen.findByRole('heading', { level: 1, name: 'Book report' })).toBeInTheDocument();
  expect(window.location.pathname).toMatch(/^\/book-report\/\d{4}-\d{2}-\d{2}$/);
});

test('the app opens on the book report and the menu starts with it (#273)', async () => {
  bookReportApi();
  render(<App />);
  expect(await screen.findByRole('heading', { level: 1, name: 'Book report' })).toBeInTheDocument();
  expect(window.location.pathname).toMatch(/^\/book-report\/\d{4}-\d{2}-\d{2}$/);
  // The shell has three menus (phone bar, tablet rail, sidebar); the sidebar lists every page.
  const menu = sidebarMenu();
  const labels = within(menu)
    .getAllByRole('link')
    .map((link) => link.textContent);
  expect(labels).toEqual([
    'Book report',
    'Essays',
    'Bucket list',
    'Calendar',
    'Table view',
    'Statistics',
    'Study terms',
    'Dashboard',
    'Level',
    'Settings',
  ]);
});

test('on a phone the bar holds the four most used pages and More opens the rest (#333)', async () => {
  bookReportApi();
  render(<App />);
  await screen.findByRole('heading', { level: 1, name: 'Book report' });
  const bar = screen
    .getAllByRole('navigation', { name: 'Main menu' })
    .find(
      (nav) =>
        nav.closest('[data-slot="bottom-tab-bar"]') ?? nav.matches('[data-slot="bottom-tab-bar"]'),
    );
  expect(bar).toBeDefined();
  expect(
    within(bar!)
      .getAllByRole('link')
      .map((link) => link.textContent),
  ).toEqual(['Book report', 'Essays', 'Bucket list', 'Calendar']);
  expect(within(bar!).getByRole('link', { name: 'Book report' })).toHaveAttribute(
    'aria-current',
    'page',
  );
  fireEvent.click(within(bar!).getByRole('button', { name: 'More' }));
  const sheet = await screen.findByRole('dialog', { name: 'Life Journal' });
  const pages = within(sheet).getByRole('navigation', { name: 'Main menu' });
  expect(within(pages).getAllByRole('link')).toHaveLength(10);
});

test('the removed day-log address (/journal) opens the book report', async () => {
  bookReportApi();
  window.history.replaceState(null, '', '/journal');
  render(<App />);
  expect(await screen.findByRole('heading', { level: 1, name: 'Book report' })).toBeInTheDocument();
  expect(window.location.pathname).toMatch(/^\/book-report\/\d{4}-\d{2}-\d{2}$/);
});
