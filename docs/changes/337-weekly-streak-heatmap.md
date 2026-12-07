# #337 Weekly report streak, heatmap and timeline

Epic #332, project-standards#1331 (Atlas: streak, calendar-heatmap, timeline, reduced-motion).

- `book-report-data.ts`: `useAllReports` reads the weekly reports once (`GET /api/book-reports?from=2000-01-01`, the server's 500-week cap). The 12 weeks view and the book report page share it, and saving or deleting a report refreshes it.
- `report-streak.ts` (new): the current and longest streak in weeks, and the state of a week. The current streak counts the weeks in a row that end with this week, or with last week while this week has no report yet (the week is not over, so it does not break the streak). A report under 100 characters is a partial week.
- `report-weeks.tsx` (new): the kit `Streak` ("4 weeks streak", Best), a heatmap with one cell per week (written, short, none; each cell is a link named with its dates and state, and the marks and a legend say the same in words), and the kit `Timeline` of the reports with the book title and the first line.
- `journal-weeks.tsx`: the 12 weeks view shows the streak, the heatmap and the timeline above the weeks list, which stays as the text alternative. `book-report.tsx`: the streak shows under the week navigation.
- Reduced motion: nothing here is animated (the kit `Streak` is static), so there is no motion to switch off.
- Tests: a fixture with 4 consecutive weeks gives a streak of 4 and the right cells, the timeline, a missed week, and the streak on the report page.

Verification: `npm run check` in CI; locally the touched tests, ESLint and `tsc` pass.
