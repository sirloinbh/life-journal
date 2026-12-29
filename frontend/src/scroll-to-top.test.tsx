import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Link, MemoryRouter, Navigate, Route, Routes, useNavigate } from 'react-router';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { ScrollToTop } from './scroll-to-top';

// #445: jsdom does not scroll, so these tests check when the window is told to.
const scrollTo = vi.fn();
beforeEach(() => {
  scrollTo.mockReset();
  vi.stubGlobal('scrollTo', scrollTo);
});
afterEach(cleanup);

let back: () => void;
function Links() {
  const navigate = useNavigate();
  back = () => void navigate(-1);
  return null;
}

function openAt(from: string, to: string) {
  render(
    <MemoryRouter initialEntries={[from]}>
      <ScrollToTop />
      <Links />
      <Link to={to}>Go</Link>
      <Routes>
        <Route path="/old" element={<Navigate to="/essays" replace />} />
        <Route path="*" element={null} />
      </Routes>
    </MemoryRouter>,
  );
  expect(scrollTo).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole('link', { name: 'Go' }));
}

test.each([
  ['another page', '/terms', '/essays'],
  ['one essay from the list', '/essays', '/essays/12'],
  ['an essay whose id looks like a year', '/essays', '/essays/2026'],
  ['another category', '/bucket-list/reading', '/bucket-list/screen'],
  ['another view with a date', '/dashboard/week/2026-11-08', '/dashboard/weeks/2026-11-08'],
  ['a page behind a redirect', '/terms', '/old'],
])('%s opens at the top', (_name, from, to) => {
  openAt(from, to);
  expect(scrollTo).toHaveBeenLastCalledWith(0, 0);
});

test.each([
  ['the previous week', '/book-report/2026-11-08', '/book-report/2026-11-01'],
  ['the latest week without a date', '/dashboard/week/2026-11-08', '/dashboard/week'],
  ['the next month', '/calendar/2026-11', '/calendar/2026-12'],
  ['another year', '/stats/2026', '/stats/2025'],
  ['a search on the same page', '/table', '/table?q=wine'],
  ['a link to an item', '/table', '/bucket-list/reading#item-3'],
])('%s keeps the position', (_name, from, to) => {
  openAt(from, to);
  expect(scrollTo).not.toHaveBeenCalled();
});

test('Back keeps the place the browser restores, and the next page opens at the top again', () => {
  openAt('/terms', '/essays');
  expect(scrollTo).toHaveBeenCalledTimes(1);
  act(() => back());
  expect(scrollTo).toHaveBeenCalledTimes(1);
  fireEvent.click(screen.getByRole('link', { name: 'Go' }));
  expect(scrollTo).toHaveBeenCalledTimes(2);
});
