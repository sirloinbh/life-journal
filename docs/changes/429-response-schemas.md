# Describe what the API answers (#429)

Issue: [#429](https://github.com/sirloinbh/life-journal/issues/429), part of #424.

## Problem

`docs/openapi.json` described no success body, and no test compared the document with real answers. The summaries of the export and the restore had already fallen behind the code.

## Changes

- `backend/src/responses.ts`: a schema for the answer of each JSON route of the app. `backend/src/openapi.ts` uses them.
- The export answer reuses the row schemas of the restore (`exportAnswer` in `backend/src/restore.ts`), so the two cannot drift apart.
- `withCheckedApi` in `backend/test/helpers.ts`: a test server that checks every answer with `expectResponse`. The integration tests of the items, quotes, logs, essays, book reports, calendar, statistics and search use it, and so do unit tests whose answers are complete.
- `openapi.test.ts`: a new route without a described answer fails.
- Corrected the summaries of the export and the restore, and the line about photos in `docs/export-format.md`.

## Limits

- The routes of the shared modules (sign-in, summary, settings, feedback, Level) have no schema yet. Their shapes belong to `sirloinbh/project-standards`. The test lists them by name, except the Level routes, which it skips by path.
- The shared checker knows one success status per route. `PUT /api/book-reports/:week` answers 201 or 200, so the document still shows its 201 with the error body. The test helper checks both.
- Tests with incomplete fake rows keep the unchecked `withApi`.

## Verification

- The backend tests of these routes, `openapi.test.ts`, ESLint on the changed files and the backend type check. Integration tests need a database, so they run in CI only. The full `npm run check` runs in CI, because the PC was short of memory.
