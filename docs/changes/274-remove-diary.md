# #274 Remove the daily diary (journal) page, API and data

- Issue: [#274](https://github.com/sirloinbh/life-journal/issues/274) (epic #261)
- Branch: `feat/274-remove-diary`
- Follows #273 (merged in PR #306), which moved the start page to the weekly book report.

## Purpose

The user does not want a diary here; the plan-routine app already has one. The Day log page, `/api/journal`, the entry-to-item links, and their tables are gone.

## Changes

- Backend: deleted `journal.ts`, `journal-items.ts`, their tests, and the `/api/journal` mount; `docs/openapi.json` is regenerated.
- Frontend: deleted `journal.tsx` and its tests, the `/journal` route, and the temporary redirect from #273. `/journal` is no longer an address: it falls to the unknown-address redirect, which opens the book report.
- Search: no longer looks in diary entries.
- Export: `journal_entries` and `journal_entry_items` are no longer written. Restore still accepts them in an older file and ignores them (the two tables are read as lists and dropped), so older exports restore without error. The restore answer no longer counts them; the Restore card text and the Back up card text no longer name journal entries.
- Migration `022_drop_journal.sql` drops the trigger on `items`, its function, and the two tables. **Choice (the card's default, confirmed by the user on 2026-11-29): the tables are dropped, not left unused.**
- `docs/export-format.md` describes the removal.
- The app name "Reviews & Diary" is a central registry value and is not renamed here; the user may want a central rename.

## Tests

- `restore.test.ts`: a file that still has the two diary tables restores, and the answer has no diary counts. The diary-specific refusal cases are gone.
- `export.test.ts`, `export.integration.test.ts`, `restore.integration.test.ts`, `search*.test.ts`, `openapi.test.ts`, `restore.test.tsx`, `app.test.tsx` updated for the removal.

## Data

The migration deletes diary rows for good. The user downloads a JSON export before the next deploy (listed in the PR under "After merging (user)"). Merging does not deploy.

## Verification

Recorded in the PR.
