import assert from 'node:assert/strict';
import { test } from 'node:test';

import type { Pool } from 'pg';

import { withApi } from './helpers.js';

// 2026-11-26 is a Thursday, so the current week starts on Sunday 2026-11-22.
const TODAY = '2026-11-26';
const THIS_WEEK = '2026-11-22';

// #272: input that breaks the report rules is refused before any query reaches the database.
function untouchedPool() {
  const fail = () => {
    throw new Error('The database must not be used for invalid input');
  };
  return { query: fail, connect: fail } as unknown as Pool;
}

const weekMessage = 'Date must be a real date in YYYY-MM-DD format';
const valid = { bookTitle: 'Human Acts', body: 'A report.' };
const refused: {
  name: string;
  method: string;
  path: string;
  body?: unknown;
  error: string;
}[] = [
  { name: 'a date in the wrong format', method: 'GET', path: '22-11-2026', error: weekMessage },
  { name: 'a date that does not exist', method: 'PUT', path: '2026-02-30', error: weekMessage },
  {
    name: 'a week that does not start on a Sunday',
    method: 'PUT',
    path: '2026-11-23',
    body: valid,
    error: 'Week must start on a Sunday',
  },
  {
    name: 'a Sunday on delete that is not a real date',
    method: 'DELETE',
    path: 'sunday',
    error: weekMessage,
  },
  {
    name: 'a week after the current one',
    method: 'PUT',
    path: '2026-11-29',
    body: valid,
    error: 'Week cannot be after the current week',
  },
  {
    name: 'a missing title',
    method: 'PUT',
    path: THIS_WEEK,
    body: { body: 'Text' },
    error: 'Book title is required',
  },
  {
    name: 'a blank title',
    method: 'PUT',
    path: THIS_WEEK,
    body: { bookTitle: '   ', body: 'Text' },
    error: 'Book title is required',
  },
  {
    name: 'a title over 200 characters',
    method: 'PUT',
    path: THIS_WEEK,
    body: { bookTitle: 't'.repeat(201), body: 'Text' },
    error: 'Book title must be 200 characters or fewer',
  },
  {
    name: 'a missing text',
    method: 'PUT',
    path: THIS_WEEK,
    body: { bookTitle: 'Title' },
    error: 'Report text is required',
  },
  {
    name: 'a text of only spaces and line breaks',
    method: 'PUT',
    path: THIS_WEEK,
    body: { bookTitle: 'Title', body: ' \r\n ' },
    error: 'Report text is required',
  },
  {
    name: 'a text over 20,000 characters',
    method: 'PUT',
    path: THIS_WEEK,
    body: { bookTitle: 'Title', body: 'a'.repeat(20_001) },
    error: 'Report text must be 20,000 characters or fewer',
  },
  {
    name: 'an item that is not an id',
    method: 'PUT',
    path: THIS_WEEK,
    body: { ...valid, itemId: 'one' },
    error: 'Item must be an id',
  },
  {
    name: 'an unknown field',
    method: 'PUT',
    path: THIS_WEEK,
    body: { ...valid, rating: 5 },
    error: 'The request contains an unknown field',
  },
  {
    name: 'an unknown list filter',
    method: 'GET',
    path: '?since=2026-01-01',
    error: 'The book report request contains an unknown filter',
  },
  {
    name: 'a list range with a date that does not exist',
    method: 'GET',
    path: '?from=2026-02-30',
    error: weekMessage,
  },
];

for (const { name, method, path, body, error } of refused) {
  test(`the book reports refuse ${name}`, async () => {
    await withApi(
      untouchedPool(),
      async (call) => {
        const url = path.startsWith('?') ? `/api/book-reports${path}` : `/api/book-reports/${path}`;
        const { status, data } = await call(url, { method, body });
        assert.equal(status, 400);
        assert.equal(data['error'], error);
      },
      { today: () => TODAY },
    );
  });
}

test('a text of 20,000 characters with CRLF line breaks reaches the database as LF', async () => {
  const saved: unknown[][] = [];
  const pool = {
    query: (_text: string, params: unknown[]) => {
      saved.push(params);
      return Promise.resolve({
        rows: [
          {
            weekStart: params[0],
            itemId: null,
            bookTitle: params[2],
            body: params[3],
            created: true,
          },
        ],
      });
    },
  } as unknown as Pool;
  const text = `${'a'.repeat(9_999)}\r\n${'b'.repeat(10_000)}`;
  await withApi(
    pool,
    async (call) => {
      const { status, data } = await call(`/api/book-reports/${THIS_WEEK}`, {
        method: 'PUT',
        body: { bookTitle: `  ${'t'.repeat(200)} `, body: `  ${text}\r\n` },
      });
      assert.equal(status, 201);
      assert.equal(data['body'], `${'a'.repeat(9_999)}\n${'b'.repeat(10_000)}`);
      assert.equal('created' in data, false);
    },
    { today: () => TODAY },
  );
  assert.deepEqual(saved, [
    [THIS_WEEK, null, 't'.repeat(200), `${'a'.repeat(9_999)}\n${'b'.repeat(10_000)}`],
  ]);
});

test('a link to an item that is not a reading item is refused', async () => {
  const asked: string[] = [];
  const pool = {
    query: (text: string) => {
      asked.push(text.trim().split(/\s+/).slice(0, 2).join(' '));
      return Promise.resolve({ rows: [], rowCount: 0 });
    },
  } as unknown as Pool;
  await withApi(
    pool,
    async (call) => {
      const { status, data } = await call(`/api/book-reports/${THIS_WEEK}`, {
        method: 'PUT',
        body: { ...valid, itemId: 7 },
      });
      assert.equal(status, 400);
      assert.equal(data['error'], 'Item must be an existing reading item');
    },
    { today: () => TODAY },
  );
  assert.deepEqual(asked, ['SELECT 1']);
});
