# Use the shared upload and CSV helper (#417)

## What changed

- The items CSV now gives a field that a spreadsheet would run as a formula a leading apostrophe. Fields stay quoted and an empty value stays an empty unquoted field. The app does not read this CSV back (the import takes .xlsx).
- Item photos and the Excel import are checked by content with `checkUpload`. The accepted types and limits are unchanged.

## Tests

`backend/test/export.test.ts`: formula fields get the apostrophe and numbers do not.
