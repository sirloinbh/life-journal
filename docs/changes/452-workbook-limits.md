# Limit the total unzipped size of an imported Excel workbook (#452)

## What changed

- Reading an .xlsx file stops with the invalid-file 400 when the parts it reads would unzip to more than 50 MB together, or when there are more than 20 worksheets. The check runs before a part over the limit is inflated.
- `docs/excel-format.md` names both limits.

## Tests

- `backend/test/xlsx.test.ts`: a workbook over the total, one with too many worksheet parts, and one naming one part many times. The existing round trips still read.
