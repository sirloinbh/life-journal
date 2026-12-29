import { type ComponentType, lazy } from 'react';

// What to do again for each page whose chunk failed: React.lazy keeps a rejection for good.
const failed = new Set<() => void>();

/**
 * Lets every page whose chunk failed ask for it again (#443). Call it when the error message goes away, not when the
 * load fails: a page that starts over at once would load forever and never show that it failed.
 */
export function forgetFailedPages() {
  for (const startOver of failed) startOver();
  failed.clear();
}

/**
 * A page loaded on first use (#328). Until its chunk arrives the nearest Suspense shows its fallback; once
 * `preload()` has resolved (the app calls it when the browser is idle, tests may call it up front) the page
 * renders at once, with no extra suspended render. A chunk that failed to load throws to the nearest error boundary.
 */
export function lazyPage<P extends object>(load: () => Promise<ComponentType<P>>) {
  let loaded: ComponentType<P> | undefined;
  const preload = () =>
    load().then((component) => {
      loaded = component;
      return { default: component };
    });
  const create = () =>
    lazy(() =>
      preload().catch((cause: unknown) => {
        failed.add(startOver);
        throw cause;
      }),
    ) as unknown as ComponentType<P>;
  let Lazy = create();
  const startOver = () => {
    Lazy = create();
  };
  const Page = (props: P) => {
    const Loaded = loaded;
    return Loaded ? <Loaded {...props} /> : <Lazy {...props} />;
  };
  return Object.assign(Page, { preload });
}
