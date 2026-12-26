import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatTodaySummary } from '../src/today-summary.js';

test('today_summary: nothing recorded', () => {
  const s = formatTodaySummary('2026-12-03', { logs: 0 });
  assert.deepEqual(s, {
    date: '2026-12-03',
    headline: 'Nothing recorded today',
    items: [],
    empty: true,
    path: '/',
  });
});

test('today_summary: two logs', () => {
  const s = formatTodaySummary('2026-12-03', { logs: 2 });
  assert.equal(s.headline, '2 item logs');
  assert.deepEqual(s.items, [{ label: 'Item logs', value: '2' }]);
  assert.equal(s.empty, false);
});
