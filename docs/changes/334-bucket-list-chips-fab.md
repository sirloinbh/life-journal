# #334 Bucket list: scrollable categories, status chips, card grid and a floating add button

Epic #332, project-standards#1330 (Atlas: scrollable-tabs, scroll-shadows, filter-chip, card-grid, fab, no-filter-results).

- `category-tabs.tsx`: the tab row is a horizontal `ScrollShadows` (a soft shadow on the edge where tabs hide) and scrolls the chosen tab into view when the address changes.
- `bucket-list.tsx`: "Show" chips All / Want to do / Done (`ToggleChips`), kept in the address as `?status=` like the table view filters; when a chip hides every item of a category that has items, `NoFilterResults` explains it and resets the filter. Item cards lay out in 2 columns from md and 3 from xl. On a phone a round floating add button ("Add a new item") sits above the bottom tab bar and opens the same dialog; the top "Add item" button is hidden under md so there is one add action on screen.
- Tests: the chips, the address, the empty state and its reset; the floating button.

Verification: `npm run check`.
