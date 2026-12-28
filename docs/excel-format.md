# Excel file format

The bucket list can be downloaded as an Excel (.xlsx) file, edited, and imported again (#263). The file is for editing the
list. The JSON file of [export-format.md](export-format.md) stays the only restore format, and the items CSV stays as it is.

| What                       | Where                                                                                            |
| -------------------------- | ------------------------------------------------------------------------------------------------ |
| Download the list          | `GET /api/items/export.xlsx` (the Export Excel button on the bucket list)                        |
| Download an empty template | `GET /api/items/template.xlsx` (the Template button)                                             |
| Import a filled file       | `POST /api/items/import`, the file as the raw request body, up to 5 MB (the Import Excel button) |

The code is `backend/src/items-excel.ts` (layout and rules) and `backend/src/xlsx.ts` (the file reader and writer, on the
`fflate` zip library).

## Sheets

One sheet per category, named with the category's label, in menu order: Reading, Movies & TV, Stage, Drinks, Travel, Coffee,
Restaurants, Things to buy. A ninth sheet, Notes, explains how to fill in the file and is ignored on import. Row 1 of each
sheet is the header; every later row is one item. Blank rows are ignored. Columns are found by their header text (letter
case ignored), so they may be reordered, and an optional column may be dropped, but `Title` must be there. A column the
sheet does not know is an error, so a typo never loses data silently.

## Columns

| Column                | Meaning                                                                                                                                                                   |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Title                 | Required, up to 200 characters.                                                                                                                                           |
| Subtype               | Only on categories with subtypes (Movies & TV, Stage, Drinks). The label (`Movie`, `TV drama`) or the stored value (`movie`, `drama`). Required there, refused elsewhere. |
| Status                | `Want to do` or `Done` (or `wishlist` / `done`). Blank means Want to do.                                                                                                  |
| Planned date          | `YYYY-MM-DD`. A real Excel date cell is read too.                                                                                                                         |
| Completed date        | `YYYY-MM-DD`. Required for Done items and refused for the others; not after today.                                                                                        |
| Cost (KRW)            | A whole number of won, `0` or more. Commas are allowed.                                                                                                                   |
| Link                  | `http://` or `https://` address. The header is `Naver Map link` on the Restaurants sheet and `Shop link` on Things to buy (`linkLabel` in `shared/contract.ts`).          |
| Tags, Companions      | Names separated by commas. A name that contains a comma is split at the comma on import. Repeated names (ignoring letter case) are kept once; at most 20.                 |
| Rating                | `0.5` to `5` in steps of `0.5`. Done items only.                                                                                                                          |
| Review                | Up to 500 characters and 5 lines. Done items only.                                                                                                                        |
| _(category details)_  | The category's detail fields from `shared/contract.ts` (for example Author, Publisher; Producer, Region, Vintage). Free text, or a 4-digit year for Vintage.              |
| `Rating: <criterion>` | One column per sub-rating criterion of the category (for example `Rating: Taste`), `0.5` to `5`. Done items only.                                                         |

Every row is checked with the same rules as the item API (`parseItem` in `backend/src/items.ts`), so the messages are the
API's own.

## Export

Every item, one sheet per category (a category with no items still gets its header row), in `id` order. Dates are written as
text so Excel does not change their format. The header row is bold and frozen.

## Template

The same sheets with the header row, one example row each (a Want to do item titled `Example <category> item`), a drop-down
list on Subtype, Status, and the rating columns, and the Notes sheet. The example rows are real rows: importing the template
as it is adds them, so delete them first.

## Import

1. The whole file is read and every row is checked first. If any row is wrong, nothing is added and the answer is a `400`
   with `error` and `errors: [{ sheet, row, message }]` (the first 20 problems; `row` is the Excel row number).
2. Otherwise the new rows are added in one transaction. A row with the same category and title as an item that is already
   there, or as an earlier row of the same file, is skipped and counted. Existing items are never changed (user decision on
   #263, 2026-11-29).
3. The answer is `{ added, skipped, byCategory }`.

Limits: 5 MB per file (a bigger body is a `413`), 20,000 rows and 200 columns per sheet, and a file that is not an .xlsx
workbook is a `400`. So is a workbook with more than 20 worksheets, or whose parts that are read unzip to more than
50 MB together. Only the value Excel saved with a cell is read; formulas are never evaluated.
