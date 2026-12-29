# Stop editors from saving an old cached copy over newer text (#432)

Issue: [#432](https://github.com/sirloinbh/life-journal/issues/432), part of #424.

## Problem

The essay and book report editors copied the query data into state once. React Query shows the cached record first and refetches in the background, so an editor could keep an old text and save all of it over a newer one: after a restore, or after editing on another device.

## Changes

- `frontend/src/lib/use-synced-draft.ts` (new): the draft follows its record. When a record with another `updatedAt` arrives, an untouched draft takes it over. A changed draft stays, and `newer` holds the other version until the person chooses. Any other version counts, not only a later one, because a restore can bring back an earlier `updatedAt`.
- `frontend/src/newer-version.tsx` (new): the question "Keep my text" or "Load the newer text". Saving is paused until then (`paused` in `use-autosave.ts`, and the Save buttons are disabled).
- `frontend/src/lib/local-draft.ts` (new): while an essay waits for that choice, its typed text is kept in this browser's localStorage, so leaving the page neither loses it nor overwrites the newer essay.
- `frontend/src/restore.tsx`: a restore drops all cached records that no page is showing, and the unsent drafts in this browser.
- After a save, a read that started before the save is cancelled, so it cannot bring the old text back.

## Verification

- `essays.test.tsx`, `book-report.test.tsx`, `use-autosave.test.tsx`, `restore.test.tsx`: 39 tests passed. New: an editor opened from the cache shows the refetched text, both choices, leaving during the choice, a restore, and the paused autosave.
- ESLint on the changed files: no findings. The full `npm run check` runs in CI, because the PC was short of memory.
- Not done: the browser check at 390x844 and 1440x900, for the same reason.

## Review

- Round 1: two accessibility findings, both fixed. The alert region now stays mounted so its text is announced, and the focus goes to the text field after a choice.

## Limits

- The server still accepts any write without a version check, so two devices that save in the same moment can overwrite each other.
- A book report that waits for the choice is not kept when the page is left. #431 covers unsaved report text.
