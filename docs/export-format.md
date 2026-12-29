# Export format

The app exports every record as one JSON file (`GET /api/export`, Settings › Back up records) and the items as a CSV file (`GET /api/export/items.csv`). Restore (#209) reads the JSON file back. This page is the contract between the two, and between them and every table added later.

The code is `backend/src/export.ts`. Both routes sit under `/api`, so they need the shared sign-in like every other record (#111).

## JSON file

File name: `life-journal-YYYY-MM-DD.json` (the service date, Asia/Seoul).

```json
{
  "format": "life-journal-export",
  "version": 1,
  "exportedAt": "2026-11-26T09:05:01.123+09:00",
  "tables": {
    "items": [{ "id": 1, "category": "reading", "...": "..." }],
    "item_quotes": [{ "id": 1, "item_id": 1, "...": "..." }],
    "item_logs": [{ "id": 1, "item_id": 1, "...": "..." }],
    "item_photos": [{ "id": 1, "item_id": 1, "object_key": "photos/1/<uuid>.jpg", "...": "..." }],
    "learned_terms": [{ "term_id": "wine-tannin", "learned_at": "2026-11-20T00:00:00.000004Z" }],
    "book_reports": [{ "id": 1, "week_start": "2026-11-22", "item_id": 1, "...": "..." }],
    "essays": [{ "id": 1, "title": "On wine", "written_date": "2026-11-20", "...": "..." }],
    "audit_log": [{ "id": 1, "at": "2026-11-25T14:59:59.000009Z", "...": "..." }]
  },
  "level": {
    "version": 1,
    "tables": {
      "goal_settings": [{ "id": 1, "lv0_start": "2020-01-01", "...": "..." }],
      "goal_metrics": [{ "id": 1, "key": "lift", "...": "..." }],
      "level_plans": [],
      "level_results": [],
      "plan_revisions": [],
      "sub_goals": [],
      "goal_links": []
    }
  }
}
```

| Field        | Meaning                                                                                                                      |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `format`     | Always `life-journal-export`. A file without it is not an export of this app.                                                |
| `version`    | The format version, an integer. It goes up when a change would make an older restore read the file wrong.                    |
| `exportedAt` | When the file was made, ISO 8601 in Asia/Seoul with its offset (`+09:00`).                                                   |
| `tables`     | One array of rows per table, in restore order: a table comes after the tables it refers to.                                  |
| `level`      | The Level menu data (see below). Optional: a file without it restores everything else and leaves the Level tables unchanged. |

All tables are read in one `REPEATABLE READ` snapshot, so the tables of a file agree with each other.

The file holds personal data (reviews, quotes, log notes, the names in `companions`, and the before and after snapshots in `audit_log`), so keep it private: it is for my own backup, not for sharing.

### Value rules

- Every column of the table is in every row, with `null` for an empty column. A row never leaves a column out.
- `timestamptz` columns are UTC text with microseconds: `2026-11-20T01:11:12.123456Z`. A JavaScript `Date` keeps only milliseconds, so this keeps the exact value for restore.
- `date` columns are `YYYY-MM-DD`.
- `bigint` and `integer` columns are JSON numbers. `numeric` columns (such as `rating` of `items` and `item_logs`) are JSON numbers.
- `jsonb` columns are JSON values as stored (objects for `details` and `sub_ratings`; any JSON value or `null` for `before` and `after` of `audit_log`).
- `text[]` columns (`tags`, `companions`) are JSON arrays of strings; an empty list is `[]`.
- Rows are sorted by primary key.

### The `level` section

The Level menu data (project-standards#1283, `backend/src/standard/level.ts`) sits beside `tables`, not inside it, because it has its own version: `{ "version": 1, "tables": { ... } }` with the seven Level tables `goal_settings`, `goal_metrics`, `level_plans`, `level_results`, `plan_revisions`, `sub_goals`, and `goal_links`, each an array of rows as the table holds them (`to_jsonb`, ids included, ordered by `id`), so plans, results, and sub-goals keep pointing at their metric. It is read in the same snapshot as `tables`. The file `format` and `version` do not change, because the section is optional and older files still load.

Restore replaces the Level tables with the section in the same transaction as the other tables, and moves the id counters past the restored ids. A section that is not valid (another `version`, a missing table) refuses the whole file before anything changes. Postgres checks every value again, and a row it refuses rolls the whole restore back.

### Tables in version 1

`items` (ordered by `id`): `id`, `category`, `subtype`, `title`, `status`, `cost_krw`, `planned_date`, `completed_date`, `details`, `rating`, `sub_ratings`, `review`, `link`, `tags`, `companions`, `created_at`, `updated_at`. The column meanings and checks are in `database/migrations/002_items.sql` to `010_item_tags_companions.sql`.

`item_quotes` (ordered by `id`, #217): `id`, `item_id`, `text`, `page`, `note`, `created_at`, `updated_at`. Quotes of a book; `item_id` refers to `items.id`. See `database/migrations/011_item_quotes.sql`.

`item_logs` (ordered by `id`, #214): `id`, `item_id`, `logged_on`, `rating`, `note`, `cost_krw`, `created_at`, `updated_at`. More visits or tastings of an item; `item_id` refers to `items.id`. See `database/migrations/013_item_logs.sql`.

`item_photos` (ordered by `id`, #29): `id`, `item_id`, `object_key`, `content_type`, `size_bytes`, `created_at`. The photo list of an item; `item_id` refers to `items.id`. **The pictures are not in the file**: they stay in the S3 bucket under `object_key` (versioning keeps a deleted one 30 days), so a restore brings the list back and the pictures show again as long as the objects exist. A restore never deletes or writes objects. See `database/migrations/024_item_photos.sql`.

`journal_entries` and `journal_entry_items` (removed, #274): the diary was removed, so the export no longer writes these two tables. A restore still accepts them in an older file and ignores their rows; their contents are not checked and not restored.

`book_reports` (ordered by `id`, #272): `id`, `week_start`, `item_id`, `book_title`, `body`, `created_at`, `updated_at`. One book report per week; `week_start` is the Sunday that starts the week and is unique, `item_id` optionally refers to a `reading` item in `items.id` (`null` when none, or after the item was deleted). See `database/migrations/020_book_reports.sql`.

`notion_pages` (removed, #275): the Notion import was removed, so the export no longer writes this table. A restore still accepts it in an older file and ignores its rows.

`essays` (ordered by `id`, #239, #253): `id`, `title`, `body`, `written_date`, `status`, `tags`, `created_at`, `updated_at`. `status` is `draft` or `done`; `tags` is an array of strings. See `database/migrations/015_essays.sql`.

`learned_terms` (ordered by `term_id`): `term_id`, `learned_at`. A `term_id` refers to a study term (the data is in `shared/terms/<domain>.ts`); ids are never renamed (`backend/src/term-ids.ts` pins them).

`audit_log` (ordered by `id`): `id`, `at`, `actor_type`, `actor_id`, `client`, `tool`, `action`, `entity`, `entity_id`, `result`, `before`, `after`, `request_id`. The change history of AI tool calls and routes; it is in the export so a restore keeps it (owner decision on #208, option B, 2026-11-26). See `database/migrations/008_audit_log.sql`. The nightly backup deletes rows older than a year, so the file holds only what is left.

### Not in the export

- `app_settings`: no code reads or writes it yet. It joins the export when a setting is stored there.
- `schema_migrations`: the migration runner's own table.
- The pictures of the photos (#29): they are in the photo bucket. The file holds only their list (`item_photos`).

## Restore

`POST /api/restore` (Settings › Restore records, #209) takes the JSON file as the request body, up to 100 MB (`backend/src/restore.ts`; every other route keeps the 256 kB limit).

- The whole file is checked before anything changes: `format`, `version` 1, the tables, and every row's fields and types. `item_quotes`, `item_logs`, `item_photos`, `audit_log`, `essays`, and `book_reports` may be missing (files made before #217, #214, #29, the 2026-11-26 owner decision on #208, #253, and #272 have none; a missing table restores as empty); `items` and `learned_terms` may not. A quote or log must belong to an item in the file, of a category that takes it (quotes: `reading`; logs: `LOG_CATEGORIES`, now `drink` and `travel`), as the API requires. `journal_entries`, `journal_entry_items` (#274), and `notion_pages` (#275) may be present (older files) and are ignored. Unknown fields and tables are refused, not dropped, so a file from a newer app is never restored with data missing. Two rows with the same key are refused. The answer names the first problems by path, such as `tables.items.2.title: Title must not be empty`.
- Then, in one transaction: lock the tables (`items` first), delete every row (children first), insert the file's rows with their own ids (`OVERRIDING SYSTEM VALUE`, parents first), and move the id sequences of `items`, `item_quotes`, `item_logs`, `item_photos`, `essays`, and `audit_log` past their largest id, so a new row gets the next id. A row the database refuses (a CHECK) rolls everything back and answers 400 with the rule's name.
- A restore replaces all data; it never merges (owner decision on #209). The screen first names every kind of record in the file with its count, says which kinds the file lacks and are therefore deleted, and asks for confirmation (#451), and suggests downloading a fresh export before.

## Adding a table or a column

A new table is added to `EXPORT_TABLE_NAMES` in `shared/contract.ts` (then `npm run contract:sync`). The type check then fails until the export, the restore answer and the text of the restore screen (`frontend/src/restore-file.ts`) name it too.

A new column of an exported table is added to its `columns` list and its `SELECT` in `EXPORT_TABLES` in the same PR, and to restore (the row schema and the column lists of the `INSERT` in `backend/src/restore.ts`). A column added after version 1 should be optional in the row schema, so older files still restore; `jsonb_to_recordset` gives `NULL` for a missing field, so the `INSERT` uses `COALESCE` to the column default where the column is `NOT NULL`. `backend/test/export.integration.test.ts` compares the exported columns of `items`, `item_quotes`, `item_logs`, `book_reports`, `essays`, and `audit_log` with each table's columns, so a forgotten column fails the test.

## Adding a table

A lane that adds a data table adds it to the export and to restore in the same PR:

1. Add the table to `EXPORT_TABLES` in `backend/src/export.ts`, after the tables it refers to, with every column (timestamps through `utc()`, `numeric` cast to `float8`) and `ORDER BY` its primary key.
2. Add it to the table list above.
3. Add it to restore: its row schema and the `tables` object in `exportFile`, and its delete and insert in `replaceRecords` (`backend/src/restore.ts`; delete children before parents, insert parents first). A table added after version 1 should be optional in `tables` (missing means empty), so older files still restore.
4. Extend the export and restore integration tests (`backend/test/export.integration.test.ts`, `backend/test/restore.integration.test.ts`) with a seeded row.

Adding a table or a column keeps `version` at 1 as long as restore treats a missing table as empty. Raise `version` when a column is renamed or removed or a value changes meaning, and teach restore to read the older version or to refuse it with a clear message.

## Items CSV

File name: `life-journal-items-YYYY-MM-DD.csv`. It is for reading in a spreadsheet; restore uses the JSON file.

- UTF-8 with a byte order mark, so Excel shows Korean text correctly.
- RFC 4180: a header row with the `items` column names above, then one row per item, CRLF line ends.
- Every value is quoted, and a quote inside a value is doubled, so commas, quotes, and line breaks stay inside their field.
- `null` is an empty unquoted field; an empty text is `""`.
- `details`, `sub_ratings`, `tags`, and `companions` are JSON text. Timestamps, dates, and numbers are written as in the JSON file.
- Values are not changed to stop a spreadsheet from reading a leading `=`, `+`, `-`, or `@` as a formula: the file holds only my own records, and changing them would break the round trip.
