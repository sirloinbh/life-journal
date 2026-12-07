import { useEffect, useRef } from 'react';
import { NavLink, useLocation } from 'react-router';

import { ScrollShadows } from './components/scroll-aids/scroll-shadows';
import { cn } from './lib/utils';

// Each tab has its own address, so going back and reloading keep the chosen one. The row scrolls sideways at 360px,
// so soft shadows show on the edge where more tabs hide (#334, Atlas: scrollable-tabs, scroll-shadows), and the chosen
// tab scrolls into view when the address changes.
export function CategoryTabs({
  path,
  tabs,
}: {
  path: string;
  tabs: readonly { key: string; label: string }[];
}) {
  const nav = useRef<HTMLElement>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    // jsdom has no scrollIntoView.
    nav.current?.querySelector('[aria-current="page"]')?.scrollIntoView?.({
      inline: 'center',
      block: 'nearest',
    });
  }, [pathname]);
  return (
    <ScrollShadows label="Category tabs" direction="horizontal" className="border-b">
      <nav ref={nav} aria-label="Category">
        <ul className="flex w-max gap-1">
          {tabs.map(({ key, label }) => (
            <li key={key}>
              <NavLink
                to={`${path}/${key}`}
                className={({ isActive }) =>
                  cn(
                    'inline-flex min-h-11 items-center border-b-2 px-3 text-body-sm font-medium whitespace-nowrap',
                    isActive
                      ? 'border-primary text-foreground'
                      : 'border-transparent text-muted-foreground hover:text-foreground',
                  )
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </ScrollShadows>
  );
}
