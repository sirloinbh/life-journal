import { expect, test } from 'vitest';

import { PARTIAL_BELOW, reportStreaks, weekState } from './report-streak';

// 2026-11-10 is a Tuesday: its week starts on Sunday 2026-11-08.
const TODAY = '2026-11-10';

test('four weeks in a row ending this week make a streak of 4', () => {
  const weeks = ['2026-11-08', '2026-11-01', '2026-10-25', '2026-10-18'];
  expect(reportStreaks(weeks, TODAY)).toEqual({ current: 4, longest: 4 });
});

test('this week without a report does not break the streak, but a missed earlier week does', () => {
  expect(reportStreaks(['2026-11-01', '2026-10-25'], TODAY)).toEqual({ current: 2, longest: 2 });
  expect(reportStreaks(['2026-10-25', '2026-10-18'], TODAY)).toEqual({ current: 0, longest: 2 });
});

test('the longest run is found anywhere in the history', () => {
  const weeks = ['2026-11-08', '2026-10-18', '2026-10-11', '2026-10-04', '2026-09-27'];
  expect(reportStreaks(weeks, TODAY)).toEqual({ current: 1, longest: 4 });
  expect(reportStreaks([], TODAY)).toEqual({ current: 0, longest: 0 });
});

test('a report is partial below the length limit', () => {
  expect(weekState(undefined)).toBe('none');
  expect(weekState({ body: 'x'.repeat(PARTIAL_BELOW - 1) })).toBe('partial');
  expect(weekState({ body: 'x'.repeat(PARTIAL_BELOW) })).toBe('written');
});
