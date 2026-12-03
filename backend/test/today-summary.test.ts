import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatTodaySummary } from '../src/today-summary.js';

test('today_summary: nothing recorded', () => {
  const s = formatTodaySummary('2026-12-03', { logs: 0, journal: false });
  assert.deepEqual(s, {
    date: '2026-12-03',
    headline: 'Nothing recorded today',
    items: [],
    empty: true,
    path: '/',
  });
});

test('today_summary: a journal and two logs', () => {
  const s = formatTodaySummary('2026-12-03', { logs: 2, journal: true });
  assert.equal(s.headline, 'Journal written today');
  assert.deepEqual(s.items, [
    { label: 'Item logs', value: '2' },
    { label: 'Journal', value: 'Written' },
  ]);
  assert.equal(s.empty, false);
});
