# #273 Make the weekly book report the first menu and the start page

- Issue: [#273](https://github.com/sirloinbh/life-journal/issues/273) (epic #261)
- Branch: `feat/273-book-report-start`
- Blocked by #272 (merged in #296).

## Purpose

The user wants the book report first. `/` now opens this week's report, "Book report" is the first menu item, and the Week and 12 weeks views read book reports instead of diary entries.

## Changes

- `frontend/src/app.tsx`: "Book report" first in the menu; "Day log" left the menu; `/` and an unknown address go to `/book-report` (which goes to this week's Sunday); the bare `/journal` address redirects there too. A dated `/journal/<date>` address still opens the old page until the diary is removed (#274), which is why the page is not deleted here.
- `frontend/src/journal-weeks.tsx`:
  - Week: shows the week's book report (title and first line, linking to it) or "No report this week. Write it", and the items completed each day. It no longer calls `/api/journal`, and the day rows no longer link to the day log.
  - 12 weeks: each week shows "Report: <title>" or "No report" (from `GET /api/book-reports?from&to`), replacing "n of 7 days written".
- `frontend/src/book-report-data.ts` (new): `useReport` and the report type, moved out of `book-report.tsx` so the Week view shares the page's cache.
- `AGENTS.project.md`: records the user's decision that this app starts on the book report, not on the day log of the shared menu rule (project-standards#1128). No managed `.standards` file mentions the day log or the start page, so no central exception was needed; if a central check objects later, an issue goes to `sirloinbh/project-standards`.
- `e2e/smoke.spec.ts` needs no change: it opens `/` and waits for the first heading, which is now "Book report".

## Tests

- `frontend/src/app.test.tsx`: the app opens on the book report (the address is `/book-report/<Sunday>`), the menu starts with "Book report" and has no "Day log", an unknown address and the bare `/journal` go to the book report.
- `frontend/src/journal-weeks.test.tsx`: the Week shows the report and completed items and never asks `/api/journal`; a week without a report offers to write it; 12 weeks show each week's report title or "No report" and open the week.

## Limits and follow-up

- The old day-log page, its API, and its tables are removed in #274 and #275.
- The browser check at 390x844 and 1440x900 is listed in the PR.

## Verification

Recorded in the PR.
