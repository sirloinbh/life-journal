# #275 Remove the Documents menu and page and the Notion import

- Issue: [#275](https://github.com/sirloinbh/life-journal/issues/275) (epic #238)
- Branch: `feat/275-remove-documents`
- Independent of #261; migration 023 follows #274's 022.

## Purpose

The user will give an AI agent Notion links to fill content instead of importing it with the app. The Documents menu, page, "Import from Notion" in Settings, the Notion API code, and the `notion_pages` table are gone. Essays stay.

## Changes

- Backend: deleted `notion.ts`, `notion-import.ts`, `notion-markdown.ts` and their tests and fixtures; removed the `/api/notion` and `/api/documents` mounts (including "copy a page into an essay") and the `notion` option of `createApp`; `docs/openapi.json` regenerated.
- Frontend: deleted `documents.tsx`, `documents-import.tsx`, `documents-data.ts` and the documents tests; the Documents menu item, the `/documents` routes (now the unknown-address redirect) and the Settings import control are gone.
- Search no longer looks in imported pages.
- `NOTION_TOKEN` is removed from `.env.example`. No deploy file referenced it; the deploy reads it from SSM only through the `@ssm` marker, which went with the line.
- Export no longer writes `notion_pages`. Restore still accepts the table in an older file and ignores it, so older exports restore without error. The restore answer and the Restore card text no longer name imported pages.
- Migration `023_drop_notion_pages.sql` drops `notion_pages`. **Choice (the card's default, user decision of 2026-11-29): the table is dropped.**
- `docs/export-format.md` describes the removal.

## Tests

- `restore.test.ts` keeps a fixture with `notion_pages` (an older file) and checks it restores; the 30 MB file case still passes through the 100 MB limit.
- Export, search, openapi, app, backup and restore tests updated for the removal.

## Data and user steps

The migration deletes imported pages for good: download a JSON export before the next deploy. Deleting the SSM parameter `/sirloinbh/life-journal/notion-token` is optional and the user's own step. Merging does not deploy.

## Verification

Recorded in the PR.
