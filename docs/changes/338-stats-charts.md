# #338 Statistics as charts with KPI cards

Epic #332, project-standards#1331 (Atlas: kpi-card, bar-chart, donut-chart, sparkline).

- `stats.tsx`: the page opens with three kit `KpiCard`s: Completed, Average rating (weighted by how many items each category rated) and Spending, whose card draws a sparkline of the monthly spending. Completed per month is the kit `BarChart` and the category share is the kit `DonutChart`. Both write their values as text (a table for screen readers, a list under the donut), so the numbers are the same as before.
- The month-and-category table and the category table stay as the accessible alternative, each inside a collapsible section ("Show the table: ...").
- `backend/src/stats.ts`: every month in `GET /api/stats` now carries `spendingKrw` (the sum of the costs of the items done that month), for the sparkline. The field is additive; the frontend still works if it is missing.
- The year navigator already had Previous year, This year and Next year, so it is unchanged.
- Tests: the cards, the chart tables, the donut list, the collapsible tables and the sparkline; the integration test checks the monthly spending against the seeded items.

Verification: `npm run check` in CI (the integration test needs the database); locally the stats tests, ESLint and `tsc` pass.
