# Name every kind of record in the restore confirmation (#451)

Issue: [#451](https://github.com/sirloinbh/life-journal/issues/451), part of #424.

## Problem

A restore also replaces the book reports, the photo records and the Level data, but the confirmation and the result did not name them. A file from before the book reports deleted every report without a word.

## Changes

- `frontend/src/restore-file.ts`: one table map holds the name of each kind. The confirmation, the result and the warning all use it.
- The confirmation now warns about each kind the file does not hold, whether the table is missing or empty: "any you have now will be deleted". A file without a Level section leaves the Level data as it is, and the confirmation says so.
- `shared/contract.ts`: `EXPORT_TABLE_NAMES`. The export, the restore answer and the table map are typed by it, so a new table does not pass the type check until all three name it.
- `docs/export-format.md`: the screen text and how to add a table.

## Choices

- The warning covers all kinds, not only book reports, essays and photos, because a restore deletes the others in the same way.
- The text says "photo records", because the pictures themselves are not in the file.

## Verification

- `restore.test.tsx`: the full list in the confirmation and the result, the warning for an old file, and the table map. `restore.test.ts` and the export tests of the backend. Integration tests run in CI only, because they need a database.
- Browser check of the production build with fake data in Chrome at 390x844 and 1440x900: the warning, the list and the result.
- ESLint on the changed files, both type checks and `npm run contract:check`. The full `npm run check` runs in CI, because the PC was short of memory.

## Limits

- The screen does not know which records exist now, so the warning also names kinds that were never used.
