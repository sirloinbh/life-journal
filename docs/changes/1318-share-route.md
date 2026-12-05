# #1318 Receive shares from the phone share sheet

- `frontend/src/share-page.tsx` is the `/share` route. It calls `readShare(window.location.search)` once and opens a new wish list item prefilled from the shared title, text and link; the category (and type, where the category has types) is chosen on the page. Nothing is written until the person presses Save. A share the worker could not read, an empty share and skipped photos each show a notice. Photos are not attached from here.
- `frontend/src/pages.tsx` lazy-loads it and `frontend/src/app.tsx` adds the `/share` route.
- The manifest `share_target`, the `sw.js` receiver and `lib/share-target.ts` arrived with the sync PR (life-journal#365). The service worker only handles the POST once it is active, so a first share right after install may miss it.
