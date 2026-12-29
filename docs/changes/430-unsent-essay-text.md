# Keep essay text when a save fails on retry or on leaving (#430)

Issue: [#430](https://github.com/sirloinbh/life-journal/issues/430), part of #424.

## Problem

Three paths lost essay text silently: "Try saving again" left the page even when the save failed again; a failed save on leaving was not reported and its text was cached as if saved; and closing the tab within the autosave delay gave no prompt.

## Changes

- `frontend/src/lib/use-autosave.ts`: new `flushOrThrow`, which rejects when the text could not be saved. `flush` still never rejects.
- `frontend/src/essays.tsx`:
  - "Try saving again" uses `flushOrThrow`, so the dialog and the editor stay when it fails. Only "Leave without saving" drops the text.
  - All text the server has not confirmed is kept in this browser (`lib/local-draft.ts`, #432). A reopened essay starts from it, unsaved, and the autosave sends it.
  - The save on leaving no longer writes into the cache before the server answers. A failure shows a toast with the reason.
  - The browser's own prompt appears for any unsent text, not only after a failed save.
  - Spaces around the title are not a change, because the server trims them.
- `frontend/src/lib/use-synced-draft.ts`: the text sent on leaving comes back as a newer version of the essay. It is recognised as this editor's own text, so typing on does not raise the question from #432.

## Verification

- `essays.test.tsx`, `book-report.test.tsx`, `use-autosave.test.tsx`: 39 passed, 6 of them new: the retry fails and then works, the save on leaving fails and the text is there again, typing on while that save runs, the closing prompt, a late answer of that save, and `flushOrThrow`.
- ESLint on the changed files: no findings. The full `npm run check` runs in CI, because the PC was short of memory.
- Not done: the browser check at 390x844 and 1440x900, for the same reason.

## Review

- Round 1: one finding, fixed. When the answer to the save on leaving came after a newer save of the reopened essay, it replaced the newer text on the screen.

## Limits

- The kept text is only in the browser where it was typed, and a sign-out does not remove it. When the browser blocks storage, the toast does not promise that the text is kept.
