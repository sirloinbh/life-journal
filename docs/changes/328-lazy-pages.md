# Lazy-load the pages (#328)

Part of the "Raise the engineering level" epic (project-standards#1329). Bucket list, Calendar, Essays, Table, Stats, Terms, Dashboard weeks, Level and the Backup card are separate chunks now; the start page stays in the entry bundle.

- `frontend/src/lib/lazy-page.tsx`: `lazyPage(load)` wraps `React.lazy`; after `preload()` has run the page renders at once.
- `frontend/src/pages.tsx`: the lazy pages and `preloadPages()`. `app.tsx` calls it when the browser is idle (a 2 s timer where `requestIdleCallback` is missing) and shows a loading skeleton inside `Suspense` meanwhile.
- The tests that open pages through the app preload the chunks once.
- Entry bundle: 541 kB (169 kB gzip) after; about 170 kB moved into separate page chunks (about 710 kB before, the same code in one file).
- Not done: a retry UI for a chunk that fails to load (the next navigation imports it again). Correction: without an error boundary a failed chunk removed the whole app, so no navigation was left. #443 adds the boundary and the retry.
