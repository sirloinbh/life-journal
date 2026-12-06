# #333 Phone navigation: bottom tab bar with a More sheet

design-system `AppShell navigation="adaptive"` (project-standards#1330, Atlas: bottom-tab-bar, navigation-rail, bottom-sheet, safe-area).

- Under 768px the shell shows a bottom tab bar with the first four menu items (Book report, Essays, Bucket list, Calendar) and a More tab that opens the other six in a sheet; from 768px a navigation rail, from 1280px the sidebar. The header menu button is gone on the phone.
- The tab choice comes from the order of the one `nav` list in `app.tsx` (no second list): Calendar moved ahead of Table view, so the sidebar order changed too.
- `app.test.tsx`: the sidebar menu lists all ten pages in the new order; the bar holds four tabs with `aria-current`, and More opens all ten.

Verification: `npm run check`.
