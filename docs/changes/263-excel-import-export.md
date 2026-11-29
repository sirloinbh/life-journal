# #263 Export, template, and import the bucket list as an Excel file

- Issue: [#263](https://github.com/sirloinbh/life-journal/issues/263)
- Branch: `feat/263-excel-import-export`
- Format: [docs/excel-format.md](../excel-format.md)

## Changes — 2026-11-29

- Backend: `GET /api/items/export.xlsx`, `GET /api/items/template.xlsx`, and `POST /api/items/import` (`backend/src/items-excel.ts`, mounted by the items router before `/:id`). The import checks every row with the item API's rules, adds the new rows in one transaction, skips rows whose category and title already exist, and reports bad rows by sheet and row.
- `backend/src/xlsx.ts`: a small .xlsx writer and reader on `fflate`.
- `items.ts` exports `parseItem`, `COLUMNS`, and a new `insertItem` (the POST route uses it too).
- Frontend: Export Excel, Template, and Import Excel buttons under the category tabs, with a result summary, the rows to fix, and a busy state (`frontend/src/items-excel.tsx`).
- `docs/openapi.json` documents the three routes.

## Package decision (user approval on #263, 2026-11-29)

One package added to `backend`: **`fflate` 0.8.3**, installed with `npm install --ignore-scripts --save-exact fflate@0.8.3 -w backend`.

| Check (docs/dependency-policy.md) | fflate 0.8.3                                 |
| --------------------------------- | -------------------------------------------- |
| Released                          | 2026-05-16 (more than 14 days)               |
| License                           | MIT (on the allow list)                      |
| Publisher, repository             | 101arrowz, github.com/101arrowz/fflate       |
| Install scripts                   | None (only `prepack`, which runs on publish) |
| Dependencies                      | None                                         |
| Blocked list                      | Not in `.standards/blocked-packages.json`    |
| `node .standards/ioc-scan.mjs`    | `ioc-scan: no suspicious items`              |

Why this and not a full Excel library: ExcelJS pulls in about ten dependencies (archiver, unzipper, tmp, and others) and has had no release since 2024; SheetJS is not published to npm any more; `read-excel-file` and `write-excel-file` are two packages. A .xlsx file is a zip of XML, and what this app needs (text and number cells, a header style, drop-down lists, a frozen row) is small, so only the zip layer is a dependency and the reader and writer are ours (about 300 lines, tested).

## Tests

- `backend/test/xlsx.test.ts`: write then read, Excel-saved features (shared strings, date cells, booleans), invalid files, the row limit.
- `backend/test/items-excel.test.ts`: the template has the nine sheets and imports as only its example rows; labels and comma lists are read; bad rows are named by sheet and row; export then read gives the same items.
- `backend/test/items-excel.integration.test.ts` (needs `TEST_DATABASE_URL`): export then import into an empty database recreates the same items; the template imports twice (second time all skipped); duplicates are skipped and never changed; one bad row adds nothing; an empty body, a non-workbook, and a 6 MB body are refused.
- `frontend/src/items-excel.test.tsx`: downloads, the import summary, the rows to fix, a refusal without rows, the size check, and the busy state.

## Verification

`npm run check`: pass, with `TEST_DATABASE_URL` set to a throwaway PostgreSQL 17 (all migrations applied). Backend 388 passed, 0 skipped (including the Excel integration tests); frontend 646 passed, 3 skipped; skills 4 passed.

Browser (Chrome, real API and Vite on a throwaway DB): at 1440x900 and 390x844 the Export Excel, Template, and Import Excel buttons show under the category tabs; importing the downloaded template added 8 items with the result line "Imported 8 items from template.xlsx."; the Restaurants edit form shows "Naver Map link (optional)"; no horizontal overflow and 0 console errors.
