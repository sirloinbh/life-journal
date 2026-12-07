# #339 Skeletons, empty states with actions, undo toasts and an offline state

Epic #332, project-standards#1331 (Atlas: skeleton, delayed-spinner, empty-state, undo, toast, offline-state).

- First loads show the kit `LoadingRegion` (skeleton shapes, still a named status) instead of a centred spinner on the essays, the essay, the calendar, the statistics, the terms, the week and 12 weeks views, the book report, the bucket list, the table view, and the quote, log and photo lists. The small spinners inside buttons stay.
- Empty lists use the `EmptyState` component with the next step: essays (Write your first essay, or Clear filters), quotes and tastings or visits (Add a quote or entry, which focuses the form), photos (how to add one), the bucket list (Add the first item) and the 12 weeks timeline (Write this week's report).
- Deleting a quote, a tasting or visit, or an essay hides the row at once and shows an Undo toast (`lib/delete-with-undo.ts`). The DELETE request is sent only when the toast ends without Undo, so Undo needs no server call. The hidden rows are kept in one small store, so the essay list hides the essay after the editor closed. If the page is closed within the few seconds, the row stays: nothing is lost by accident. A failed delete brings the row back and says why. The essay editor still sends an unsent draft when it closes, so Undo restores the latest text.
- A failed health check replaces the page content with the kit `OfflineState` ("The server cannot be reached", Check again); the alert line in the header stays.
- Not done: the delayed spinner for refreshes (no page shows a refresh spinner today), and photo deletes keep their confirm dialog (the card names quotes, logs and essays).
- Tests: the Undo and expiry of quote, tasting and essay deletes, the empty states, and the offline state.

Verification: `npm run check` in CI; locally the touched tests, ESLint and `tsc` pass.
