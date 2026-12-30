# Describe both answers of PUT book-reports in the API document

Issue: [#489](https://github.com/sirloinbh/life-journal/issues/489). It uses the `responses` field of the shared builder ([project-standards#1898](https://github.com/sirloinbh/project-standards/issues/1898)).

## Problem

`PUT /api/book-reports/:week` answers 201 for a new report and 200 for a replaced one, with the same body. The API document described the 201 with the error shape, and the test helper checked a 201 as if it were a 200.

## Changes

- `backend/src/openapi.ts`: the route also lists the body of the 201.
- `docs/openapi.json`: regenerated; the 201 now refers to `BookReport`.
- `backend/test/helpers.ts`: `withCheckedApi` checks every answer as it is. The special case for a second success status is gone; this was the only route that needed it.

The API itself does not change.

## Verification

- `backend/test/book-reports.integration.test.ts` saves a week for the first time (201) and again (200) through `withCheckedApi`, so `expectResponse` checks both. It needs a database and runs in CI.
- Local: `openapi.test.ts`, `book-reports.test.ts`, format check, lint and the backend type check pass. The rest of `npm run check` runs in CI, because the PC is short of memory.
