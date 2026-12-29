import { useLayoutEffect, useRef } from 'react';
import { useLocation, useNavigationType } from 'react-router';

/** The address without the day, month or year at its end: two weeks of the Week view are one page. An essay id is no year. */
const pageOf = (pathname: string) =>
  pathname.replace(/\/$/, '').replace(/\/\d{4}(-\d{2}){1,2}$|(?<=^\/stats)\/\d{4}$/, '');

/**
 * Opens another page at its top (#445). Back and Forward keep the place the browser restores, an address with a hash goes
 * to its target, and the previous and next links of a week, month or year stay where they are.
 */
export function ScrollToTop() {
  const { pathname, hash } = useLocation();
  const type = useNavigationType();
  const page = pageOf(pathname);
  const shown = useRef(page);
  useLayoutEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    if (type !== 'POP' && hash === '') window.scrollTo(0, 0);
  }, [page, hash, type]);
  return null;
}
