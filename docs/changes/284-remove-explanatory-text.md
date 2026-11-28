# #284 Remove explanatory, example and motivational text

- Issue: [#284](https://github.com/sirloinbh/life-journal/issues/284) (tracking: sirloinbh/project-standards#1216; rule: design-system `docs/guidelines.md`, "Screen text rule")

## Changes — 2026-11-29

Search used: `description=`, `e\.g\.`, `placeholder=`, `aria-describedby` and `text-muted-foreground` paragraphs in `frontend/src` (not tests, not the UI kit).

Removed:

- The page description of every page (Bucket list, Table view, Calendar, Day log, Essays, Documents, essay editor, Statistics, Study terms, Settings, Notion page) and the unused "No features yet" explanation.
- Sub-ratings note on the item form, the bucket-list category description in front of the item count (the count stays), the item log intro, the table view filter note, and the Notion database note.

Kept: labels, errors, empty-state titles and next-step text, status text, dialog consequence text.

Tests: the bucket-list count tests read the count without the category description.
