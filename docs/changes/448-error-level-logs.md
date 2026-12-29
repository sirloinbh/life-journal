# Mark database and photo cleanup failures as error-level logs (#448)

Issue: [#448](https://github.com/sirloinbh/life-journal/issues/448), part of #424.

## Problem

Three app log lines had no `level`: a lost database connection, and the two for photo files that could not be removed from storage. The daily report counts, and a deploy keeps, only lines with `"level":"error"`. So a private picture could stay in the bucket while the report said `errors=0`, and the only record of its key was lost at the next deploy.

## Changes

- `backend/src/log.ts`: `logError` writes one line with `time`, `level: "error"` and the event, in the shape of the standard request log.
- `backend/src/pool.ts` and `backend/src/item-photos.ts` use it for the three lines. Their other fields are unchanged.

## Verification

- `pool.test.ts` and `item-photos.test.ts`: the exact fields of the three lines, the time, and the text that `deploy/report.sh` looks for.
- ESLint on the changed files and the backend type check. The full `npm run check` runs in CI, because the PC was short of memory.

## Limits

- The daily report lists request ids. These lines have none, so they show as `no-id`; the event is in the log itself.
