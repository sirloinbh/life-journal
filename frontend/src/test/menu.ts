import { screen } from '@testing-library/react';

/**
 * The sidebar: the menu inside the aside that lists every page. The shell has three menus (phone bar, tablet rail,
 * sidebar, `navigation="adaptive"`, #333), so a test of the page list asks for this one by name.
 */
export function sidebarMenu(): HTMLElement {
  const menu = screen
    .getAllByRole('navigation', { name: 'Main menu' })
    .find((nav) => nav.closest('aside') && nav.classList.contains('xl:block'));
  if (!menu) throw new Error('no sidebar menu');
  return menu;
}
