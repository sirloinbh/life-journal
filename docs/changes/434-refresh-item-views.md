# Refresh the calendar, statistics and reading list after item changes (#434)

Issue: [#434](https://github.com/sirloinbh/life-journal/issues/434), part of #424.

## Problem

An item write marked only the table's cached pages stale. The calendar, the week views, the statistics and the reading list of the book report kept their old data for up to 30 seconds, so an item just marked as done still showed as planned.

## Changes

- `frontend/src/item-pages.ts`: `itemViewKeys` lists every cached view built from items: the table, the reading list, the calendar (also used by the week views) and the statistics.
- `frontend/src/bucket-list/use-items.ts`: an item write marks all of them stale. They are not on screen then, so the save does not wait for them. The share page uses the same write.
- Tastings and visits need nothing: the calendar and the statistics do not read them.

## Verification

- `item-views-cache.test.tsx` (new): the calendar, the statistics, the book report and the week view ask again after an item change within the cache time, and the save itself does not load them.
- With the old invalidation all four new tests fail.
- `book-report.test.tsx`, ESLint on the changed files and the frontend type check. The full `npm run check` runs in CI, because the PC was short of memory.
