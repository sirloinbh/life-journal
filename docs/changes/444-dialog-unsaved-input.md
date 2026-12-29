# Ask before closing a bucket list dialog that has typed input (#444)

Issue: [#444](https://github.com/sirloinbh/life-journal/issues/444), part of #424.

## Problem

An outside press, Escape or the X closed the item, rating, review, quote and visit forms at once and dropped what was typed. On a phone a touch beside the sheet was enough.

## Changes

- `frontend/src/lib/form-changes.ts`: each form reports whether its values differ from what it opened with. Text typed and taken back counts as unchanged. A changed select always counts as a change, because Radix fills its hidden select only after the form is on the page.
- `frontend/src/bucket-list.tsx`: closing the dialog, and changing the tab of the item panel, goes through `useUnsavedChanges`. With changes it asks "Discard unsaved changes?"; without changes it closes at once. Closing or reloading the browser tab shows the browser's own question.
- `frontend/src/item-detail.tsx`: the tabs open on a press, Enter or Space, and no longer on focus alone. Otherwise the focus that returns to a tab after "Keep editing" asked again.

## Choices

- The Cancel button also asks when something was typed. It uses the same close path as the X.

## Verification

- `bucket-list.test.tsx`: new tests for an outside press, Escape and the X on a review, tags and a subtype on a new item, and closing or changing the tab over a typed quote.
- `bucket-list.test.tsx`: 81 passed. The older test of a failed save now expects the question, because the typed input is still unsaved.
- Browser check of the production build with fake data in Chrome at 390x844 and 1440x900: an outside touch or press, Escape, the tab change, the kept text, and the focus back on the opening button.
- ESLint on the changed files and the frontend type check. The full `npm run check` runs in CI, because the PC was short of memory.

## Limits

- Inside the panel, pressing Edit on another quote or visit still replaces an open edit form without a question.
