# #323 Stage 3: a two-user test for every route family

- Issue: https://github.com/sirloinbh/life-journal/issues/323 (epic sirloinbh/project-standards#1321)
- Branch: `feat/323-two-user-route-tests`

## Purpose

Stages 1 and 2 scoped the tables, the restore and the AI tools. This stage proves every route family with two users and records what stage 3 checked.

## Changes

- `backend/test/user-scope.integration.test.ts`: a new test with the non-superuser role. User A creates an item, a quote, a drink item with a tasting log, an essay, a weekly book report and a learned term. User B gets 404 on every read, write and delete of A's records and of A's parent items, sees nothing of A in the lists, calendar, stats, search and terms, and B's delete of the same term leaves A's. When B restores A's export (the ids belong to A) the database refuses it with a 4xx and A's items are unchanged.

## Checked, no change needed

- Unique keys: `learned_terms` and `book_reports` already include `user_id` (027).
- Restore (project-standards#1631): it deletes and replaces only the signed-in user's rows (row-level security), never lowers an id counter under other users' ids, and refuses a file whose ids collide with another user's rows (now tested). It does not use the shared `restoreUserBackup` helper because this restore also handles the Level section and the photo list.
- Jobs: life-journal has no background job.
- Owner-only on purpose: the Level module (`/level`). Photo files stay in S3 under `photos/<item id>/<uuid>`; an item id is never reused, so keys do not collide across users.

## Verification

- Local Postgres 17: the 4 tests of `user-scope.integration.test.ts` pass; tsc, eslint, prettier clean. CI runs the rest.
