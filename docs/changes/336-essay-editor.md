# #336 Essay editor: save indicator, formatting toolbar and a leave guard

Epic #332, project-standards#1331 (Atlas: autosave-indicator, unsaved-changes, tag-input, inline-edit).

- `essays.tsx`: the editor header shows the kit's `AutosaveIndicator` (Saving, Saved, Could not save with Retry) and the time of the last save, or "Unsaved changes, saved automatically" while a draft waits. The old line at the bottom is gone.
- `markdown-format.ts` (new): pure functions for heading, bold, list and link edits on a text and a selection (toggle off on a second press, several lines, a backwards selection). The toolbar above the text box applies them and restores the selection.
- A failed save keeps the text and the editor. Leaving through "All essays" then opens the kit's `UnsavedChangesDialog` (Keep editing, Leave without saving, Try saving again); closing the tab shows the browser prompt. Leaving without saving drops the unsent text on purpose; without a failure, leaving still sends the draft as before.
- Already in place and kept: the tag field with suggestions from the used tags (Combobox plus chips), and the Write and Preview toggle that renders the Markdown.
- Tests: the formatting functions, the toolbar and selection, the header after a save, and the failed save and the leave dialog.

Verification: `npm run check` in CI; locally the essays and markdown-format tests, ESLint and `tsc` pass.
