# #272 Add weekly book reports

- Issue: [#272](https://github.com/sirloinbh/life-journal/issues/272) (epic #261)
- Branch: `feat/272-book-reports`
- Choice: one book report per week (the issue default, relayed by the coordinator). A week with several books is written in one body.

## Purpose

The user wants a weekly book report as the main writing in the app, replacing the daily diary. This adds the weekly report; the start page card (#273) and the diary removal (#274) build on it.

## Changes

- `database/migrations/020_book_reports.sql` (new): `book_reports` with a unique `week_start` that must be a Sunday, an optional `item_id` to `items` (`ON DELETE SET NULL`, so deleting the item keeps the report), `book_title` (1 to 200 characters), `body` (1 to 20,000 characters), and timestamps. Safe to run again.
- `backend/src/book-reports.ts` (new), mounted at `/api/book-reports` in `backend/src/app.ts`:
  - `GET /api/book-reports?from&to`: reports newest week first (both ends included, up to 500), answers `{ reports }`.
  - `GET /api/book-reports/:week`: the report or 404 "Book report not found".
  - `PUT /api/book-reports/:week` with `{ itemId?, bookTitle, body }`: 201 when new, 200 when it replaced the report. Trims the title and text, turns every line break into `\n`, refuses a week that is not a Sunday, a week after the current one (Asia/Seoul), an unknown field, and an item that is not an existing reading item.
  - `DELETE /api/book-reports/:week`: 204 or 404.
- `backend/src/openapi.ts`, `docs/openapi.json`: the four routes.
- `backend/src/export.ts`, `backend/src/restore.ts`, `docs/export-format.md`: `book_reports` in export and restore. It is optional in older files (restores as empty); two reports for one week are refused.
- `frontend/src/book-report.tsx` (new), `frontend/src/app.tsx`, `frontend/src/week-dates.ts`: a "Book report" menu entry and the page `/book-report/:week`. A missing, unreal, non-Sunday, or future week goes to this week. Previous week, next week (not past this week), and "This week" links; a "Reading item (optional)" list that fills the book title; the title, the text with the 20,000-character counter, Save, and Delete with a confirmation; "Unsaved changes" while the form differs from the saved report.

## Tests

- `backend/test/book-reports.test.ts` (new, no DB): bad dates, a non-Sunday week, a future week, a missing, blank, or long title, a missing, blank, or long text, a bad item id, an unknown field, and an unknown filter are refused before any query; 20,000 characters with CRLF reach the database trimmed with LF; a non-reading item is refused.
- `backend/test/book-reports.integration.test.ts` (new, needs `TEST_DATABASE_URL`, own schema, the migration applied twice): 201 then 200 with one row; a second week keeps its own report; only a reading item links; the list and range; deleting the item keeps the report with its title; the database CHECKs.
- `backend/test/export*.test.ts`, `backend/test/restore*.test.ts`: the new table in the export, the restore order, the sequence, the optional table, and a duplicate week.
- `backend/test/openapi.test.ts`: the router list knows `/api/book-reports`.
- `frontend/src/book-report.test.tsx` (new): opens on this week and redirects bad weeks; write, reload, and week navigation; picking a reading item fills the title and sends the item; a refused save keeps the text; delete asks first.

## Limits and follow-up

- The start page card (#273) and removing the diary (#274) are separate issues.
- DB integration tests run only with `TEST_DATABASE_URL`; without it they are skipped.

## Verification

Recorded in the PR.
