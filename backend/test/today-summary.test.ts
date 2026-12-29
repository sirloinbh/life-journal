import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatTodaySummary, type TodayFigures } from '../src/today-summary.js';

const none: TodayFigures = { completed: 0, essays: 0, reports: 0, logs: 0 };

test('today_summary: nothing recorded', () => {
  assert.deepEqual(formatTodaySummary('2026-12-03', none), {
    date: '2026-12-03',
    headline: 'Nothing recorded today',
    items: [],
    empty: true,
    path: '/',
  });
});

for (const [figures, headline, label] of [
  [{ completed: 1 }, '1 completed item', 'Completed items'],
  [{ essays: 1 }, '1 essay', 'Essays'],
  [{ reports: 1 }, '1 book report', 'Book reports'],
  [{ logs: 1 }, '1 item log', 'Item logs'],
] as const) {
  test(`today_summary: only ${headline}`, () => {
    const summary = formatTodaySummary('2026-12-03', { ...none, ...figures });
    assert.equal(summary.headline, headline);
    assert.deepEqual(summary.items, [{ label, value: '1' }]);
    assert.equal(summary.empty, false);
  });
}

test('today_summary: several kinds, without the ones that are zero', () => {
  const summary = formatTodaySummary('2026-12-03', {
    completed: 2,
    essays: 0,
    reports: 1,
    logs: 3,
  });
  assert.equal(summary.headline, '2 completed items, 1 book report, 3 item logs');
  assert.deepEqual(summary.items, [
    { label: 'Completed items', value: '2' },
    { label: 'Book reports', value: '1' },
    { label: 'Item logs', value: '3' },
  ]);
  assert.equal(summary.empty, false);
});
