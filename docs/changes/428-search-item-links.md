# Link a search result to the item itself (#428)

Issue: [#428](https://github.com/sirloinbh/life-journal/issues/428), part of #424.

## Problem

The top bar search linked an item to the table filtered by its whole title. The table refuses a search term over 100 characters, and a title may have 200, so such a result opened an error and never the item.

## Changes

- `backend/src/search.ts`: an item result links to `/bucket-list/<category>#item-<id>`, as the table and the calendar already do. The bucket list scrolls to the item, marks it and moves the focus there.

## Verification

- `search.test.ts`: the answer passes the item link on.
- `search.integration.test.ts`: item links, and a new case with a title of 197 characters. It needs a database, so it runs in CI.
- ESLint on the changed files and the backend type check. The full `npm run check` runs in CI, because the PC was short of memory.
