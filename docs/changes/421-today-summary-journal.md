# Fix today_summary after the diary was removed (#421)

`today_summary` answered 500 for every date. It read `journal_entries`, which `022_drop_journal.sql` (#274) had dropped before the tool was added (#343).

- `backend/src/today-summary.ts`: counts the item logs of the day only. The "Journal" pair and the "Journal written today" headline are gone with the diary.
- `backend/test/ai-tools.integration.test.ts`: calls the tool through its route on the migrated tables. Before the fix it failed with 500 (`relation "journal_entries" does not exist`).
- `backend/test/today-summary.test.ts`: the formatter cases without the diary.

No migration and no change to stored rows.

## Verification

- The integration test failed before the fix and passes after it, on a local PostgreSQL 17 database with all migrations applied.
- The result of the full check is in the PR.

## Production logs
