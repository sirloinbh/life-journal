# Keep the app when a page cannot be opened (#443)

Issue: [#443](https://github.com/sirloinbh/life-journal/issues/443), part of #424.

## Problem

Each page is its own chunk (#328). When a chunk did not load, for example on a weak connection or in a tab from before an update, nothing caught the error. React took the whole app away, with the menu, and left an empty screen. An error while a page renders did the same.

## Changes

- `frontend/src/page-error-boundary.tsx`: a boundary inside the app shell, around the pages. In place of the page it says "This page could not be opened", with "Try again" and "Reload". The menu stays. Opening another page removes the message.
- `frontend/src/lib/lazy-page.tsx`: `React.lazy` keeps a failed import for good, so a failed page now gets a new lazy component when the message goes away. "Try again", or opening the page again, imports the chunk once more.
- `docs/changes/328-lazy-pages.md`: corrected the line that said the next navigation imports a failed chunk again.

## Choices

- The new lazy component is made when the message goes away, not when the load fails. Otherwise React could start the load again by itself and never show the message.
- "Reload" is there because a tab from before an update asks for files that no longer exist. Only a reload brings the new ones.

## Verification

- `page-error-boundary.test.tsx`: a failed chunk keeps the menu; a retry that fails shows the message again after one request; a retry that works opens the page; another page opens from the menu; an error while rendering keeps the menu.
- Browser check of the production build with fake data in Chrome at 390x844 and 1440x900, with the Statistics chunk blocked and then allowed.
- ESLint on the changed files and the frontend type check. The full `npm run check` runs in CI, because the PC was short of memory.

## Limits

- An error in the shell itself, outside the pages, still removes the app.
- Only Chrome was checked. A browser that remembers a failed import needs "Reload".
