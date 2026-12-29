# Keep unsaved book report text (#431)

Issue: [#431](https://github.com/sirloinbh/life-journal/issues/431), part of #424.

## Problem

The report draft lived only in the page's state, so changing the week, opening another page, a reload, or a sign-in redirect dropped up to 20,000 characters without a question. A finished save also replaced the fields with the server's answer, so text typed during the save disappeared.

## Decision

Unsaved text is kept in this browser per week, and Save stays a button. Two other ways were considered:

- A leave question on every link: the app uses `BrowserRouter`, which cannot block navigation from the menu, and a sign-in redirect cannot be asked about.
- Autosave to the server: a report needs a title and a text before the server accepts it, so a local draft would be needed anyway.

## Changes

- `frontend/src/book-report.tsx`: the draft is written to localStorage (`lib/local-draft.ts`, #432) on each change and removed once it is saved or discarded. Opening the week again shows it, with the caption "Unsaved changes, kept in this browser". If the report changed elsewhere meanwhile, the question from #432 appears.
- The browser's own prompt appears when the tab closes or reloads with unsaved text (`useUnsavedChanges`).
- "Discard changes" brings back the last saved report, after a confirmation.
- After a save, only the fields that still hold what was sent take the server's value.

## Verification

- `book-report.test.tsx`: 11 passed, 4 of them new: text restored after another week and a reload with the closing prompt, discard, typing during a save, and a save that ends after the page was left.
- ESLint on the changed files: no findings. The full `npm run check` runs in CI, because the PC was short of memory.
- Not done: the browser check at 390x844 and 1440x900, for the same reason.

## Limits

- The kept text is only in the browser where it was typed, and a sign-out does not remove it.
- When the browser blocks storage, the caption says only "Unsaved changes" and moving inside the app still drops the text; the prompt on closing the tab works.
