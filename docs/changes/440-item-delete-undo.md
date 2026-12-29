# Say what an item delete removes and allow undo (#440)

Issue: [#440](https://github.com/sirloinbh/life-journal/issues/440), part of #424.

## Problem

Deleting a bucket list item also deletes its quotes, tastings or visits and photos. The question named only the title, and the request went out at once. Deleting a single quote already had an Undo.

## Changes

- `frontend/src/bucket-list/attached-records.tsx`: the delete dialog names what goes away, for example "Deleted with it: 2 quotes and 3 photos." It asks for the counts when the dialog opens. If a count fails, it says that these records are deleted too.
- `frontend/src/bucket-list.tsx`: the item leaves the list at once with an Undo toast, through the same `deleteWithUndo` as quotes. The toast says that the item comes back with its records and photos. The request goes out only when the toast ends, so Undo, or closing the page before that, deletes nothing.
- The focus moves to the next item, or to the visible add button when the list is empty, because the card with the Delete button is gone. After Cancel it returns to the Delete button.
- A failed delete brings the item back and says why in a toast, also when another category or page is open.

## Choices

- Both the counts and the Undo are the choice of the coordinating agent for this card. It is not an owner decision.

## Verification

- `bucket-list.test.tsx`: new tests for the counts, no records, a failed count, Undo without a request, the delete after the toast, and the focus. Older tests now let the toast run out.
- Browser check of the production build with fake data in Chrome at 390x844 and 1440x900: the counts, the focus, Undo, the delete after the toast, and a page reload before the toast ends, which keeps the item.
- ESLint on the changed files and the frontend type check. The full `npm run check` runs in CI, because the PC was short of memory.

## Limits

- While the toast shows, the table view, the calendar and the search still list the item, because nothing is deleted yet.
