# Skip the audit row when an essay save changes only the text (#438)

Issue: [#438](https://github.com/sirloinbh/life-journal/issues/438), part of #424.

## Problem

The essay editor saves a few seconds after typing stops. Each save wrote a row to the change history (`audit_log`), but the history leaves out the text, so the row held the same facts before and after. These rows stay for a year and are all in the JSON export, which has a size limit (#425).

## Changes

- `backend/src/essays.ts`: a save writes a history row only when the title, date, status or tags changed. Creating and deleting an essay still write one each.

## Choices

- No row at all for a text change, instead of one per editing session, is the choice of the coordinating agent for this card. It is not an owner decision. `updated_at` of the essay still shows the last save.
- Rows that exist already are not deleted. The nightly backup removes them after a year.

## Verification

- `essays.integration.test.ts`: text-only saves, with all fields sent and with the text alone, add no row; a change of the title, date, status or tags adds one each. It needs a database, so it runs in CI.
- `essays.test.ts`, ESLint on the changed files and the backend type check. The full `npm run check` runs in CI, because the PC was short of memory.
