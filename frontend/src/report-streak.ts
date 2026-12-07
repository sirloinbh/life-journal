import { addDays, weekStart } from './components/period-nav/periods';

// #337: the weekly report habit. A week counts when it has a report. Pure functions, so a fixture can check them.

/** A report shorter than this many characters counts as a partial week. */
export const PARTIAL_BELOW = 100;

export type WeekState = 'written' | 'partial' | 'none';

export function weekState(report: { body: string } | undefined): WeekState {
  if (!report) return 'none';
  return report.body.trim().length < PARTIAL_BELOW ? 'partial' : 'written';
}

/**
 * The current streak counts the weeks in a row that end with this week, or with last week while this week has no report
 * yet (the week is not over, so it does not break the streak). The longest is the best run anywhere in the list.
 */
export function reportStreaks(
  weeks: readonly string[],
  today: string,
): { current: number; longest: number } {
  const have = new Set(weeks);
  const thisWeek = weekStart(today);
  let cursor = have.has(thisWeek) ? thisWeek : addDays(thisWeek, -7);
  let current = 0;
  while (have.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -7);
  }
  let longest = 0;
  for (const week of have) {
    // Only count from the first week of a run.
    if (have.has(addDays(week, -7))) continue;
    let run = 0;
    for (let next = week; have.has(next); next = addDays(next, 7)) run += 1;
    longest = Math.max(longest, run);
  }
  return { current, longest };
}
