import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { defined, testPool, withCheckedApi } from './helpers.js';

const url = process.env['TEST_DATABASE_URL'];
const SCHEMA = 'test_book_reports';
const TODAY = '2026-11-26';
const THIS_WEEK = '2026-11-22';

// #272: the table in its own schema, with a minimal items table to point at. The migration is applied
// twice to show it is safe to run again.
async function scratchPool(t: { after: (fn: () => Promise<void>) => void }) {
  const setup = testPool({ max: 1 });
  await setup.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE; CREATE SCHEMA ${SCHEMA}`);
  await setup.query(`SET search_path TO ${SCHEMA}`);
  await setup.query(
    'CREATE TABLE items (id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, category text NOT NULL, title text NOT NULL)',
  );
  const sql = await readFile(
    new URL('../../database/migrations/020_book_reports.sql', import.meta.url),
    'utf8',
  );
  await setup.query(sql);
  await setup.query(sql);
  // What migration 027 does to this table (the full file needs every table of the app).
  await setup.query(`
    ALTER TABLE book_reports ADD COLUMN user_id text NOT NULL DEFAULT 'local';
    ALTER TABLE book_reports DROP CONSTRAINT book_reports_week_start_key;
    ALTER TABLE book_reports ADD CONSTRAINT book_reports_week_start_key UNIQUE (user_id, week_start);`);
  await setup.end();
  const pool = testPool({ options: `-c search_path=${SCHEMA}` });
  t.after(async () => {
    try {
      await pool.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
    } finally {
      await pool.end();
    }
  });
  return pool;
}

type Report = {
  weekStart: string;
  itemId: number | null;
  bookTitle: string;
  body: string;
  createdAt: string;
  updatedAt: string;
};

type Summary = Pick<Report, 'weekStart' | 'itemId' | 'bookTitle'> & {
  excerpt: string;
  textLength: number;
};

test(
  'each week keeps its own report, saving twice updates it, and deleting an item keeps the report',
  { skip: !url },
  async (t) => {
    const pool = await scratchPool(t);
    const {
      rows: [reading],
    } = await pool.query<{ id: number }>(
      "INSERT INTO items (category, title) VALUES ('reading', 'Human Acts') RETURNING id",
    );
    const {
      rows: [film],
    } = await pool.query<{ id: number }>(
      "INSERT INTO items (category, title) VALUES ('movie', 'A film') RETURNING id",
    );
    await withCheckedApi(
      pool,
      async (call) => {
        const put = (week: string, body: unknown) =>
          call(`/api/book-reports/${week}`, { method: 'PUT', body });

        const first = await put(THIS_WEEK, {
          itemId: defined(reading).id,
          bookTitle: ' Human Acts ',
          body: 'Line one.\r\nLine two.',
        });
        assert.equal(first.status, 201);
        const created = first.data as Report;
        assert.equal(created.weekStart, THIS_WEEK);
        assert.equal(created.itemId, defined(reading).id);
        assert.equal(created.bookTitle, 'Human Acts');
        assert.equal(created.body, 'Line one.\nLine two.');

        const second = await put(THIS_WEEK, { bookTitle: 'Human Acts', body: 'Edited.' });
        assert.equal(second.status, 200);
        const updated = second.data as Report;
        assert.equal(updated.itemId, null);
        assert.equal(updated.body, 'Edited.');
        assert.equal(updated.createdAt, created.createdAt);
        const { rows } = await pool.query('SELECT count(*)::int AS count FROM book_reports');
        assert.deepEqual(rows, [{ count: 1 }]);

        // A second week keeps its own report.
        const other = await put('2026-11-15', {
          itemId: defined(reading).id,
          bookTitle: 'Human Acts',
          body: 'Last week.',
        });
        assert.equal(other.status, 201);
        assert.deepEqual((await call(`/api/book-reports/${THIS_WEEK}`)).data, updated);
        assert.equal(
          ((await call('/api/book-reports/2026-11-15')).data as Report).body,
          'Last week.',
        );

        // Only a reading item can be linked.
        const wrong = await put('2026-11-08', {
          itemId: defined(film).id,
          bookTitle: 'x',
          body: 'x',
        });
        assert.equal(wrong.status, 400);
        assert.equal(
          (await put('2026-11-08', { itemId: 999999, bookTitle: 'x', body: 'x' })).status,
          400,
        );

        // An empty week is a 404, and the list runs newest first within the range.
        assert.equal((await call('/api/book-reports/2026-11-01')).status, 404);
        const all = await call('/api/book-reports');
        assert.deepEqual(
          (all.data['reports'] as Report[]).map(({ weekStart }) => weekStart),
          [THIS_WEEK, '2026-11-15'],
        );
        const ranged = await call('/api/book-reports?from=2026-11-15&to=2026-11-21');
        assert.deepEqual(
          (ranged.data['reports'] as Report[]).map(({ weekStart }) => weekStart),
          ['2026-11-15'],
        );

        // The list holds a summary, never the full text (#436).
        assert.deepEqual(all.data['reports'], [
          {
            weekStart: THIS_WEEK,
            itemId: null,
            bookTitle: 'Human Acts',
            excerpt: 'Edited.',
            textLength: 7,
          },
          {
            weekStart: '2026-11-15',
            itemId: defined(reading).id,
            bookTitle: 'Human Acts',
            excerpt: 'Last week.',
            textLength: 10,
          },
        ]);
        const summaryOf = async (body: string) => {
          assert.equal((await put('2026-11-08', { bookTitle: 'x', body })).status, 201);
          const { data } = await call('/api/book-reports?from=2026-11-08&to=2026-11-08');
          await call('/api/book-reports/2026-11-08', { method: 'DELETE' });
          const { excerpt, textLength } = defined((data['reports'] as Summary[])[0]);
          return { excerpt, textLength };
        };
        assert.deepEqual(await summaryOf('가'.repeat(120)), {
          excerpt: '가'.repeat(120),
          textLength: 120,
        });
        assert.deepEqual(await summaryOf(`${'a'.repeat(121)}\nSecond line`), {
          excerpt: `${'a'.repeat(120)}…`,
          textLength: 133,
        });
        assert.deepEqual(await summaryOf('First line\nSecond line'), {
          excerpt: 'First line',
          textLength: 22,
        });

        // Deleting the item keeps the report and its title; the link is cleared.
        await pool.query('DELETE FROM items WHERE id = $1', [defined(reading).id]);
        const kept = (await call('/api/book-reports/2026-11-15')).data as Report;
        assert.equal(kept.itemId, null);
        assert.equal(kept.bookTitle, 'Human Acts');

        assert.equal(
          (await call(`/api/book-reports/${THIS_WEEK}`, { method: 'DELETE' })).status,
          204,
        );
        assert.equal(
          (await call(`/api/book-reports/${THIS_WEEK}`, { method: 'DELETE' })).status,
          404,
        );
        assert.equal((await call(`/api/book-reports/${THIS_WEEK}`)).status, 404);
      },
      { today: () => TODAY },
    );
  },
);

test(
  'the database refuses a week that is not a Sunday, a bad title or text, and a second report for a week',
  { skip: !url },
  async (t) => {
    const pool = await scratchPool(t);
    const insert = (week: string, title: string, body: string) =>
      pool.query('INSERT INTO book_reports (week_start, book_title, body) VALUES ($1, $2, $3)', [
        week,
        title,
        body,
      ]);
    await assert.rejects(insert('2026-11-23', 'T', 'a'), /book_reports_week_start_check/);
    await assert.rejects(insert(THIS_WEEK, '', 'a'), /book_reports_title_check/);
    await assert.rejects(insert(THIS_WEEK, 't'.repeat(201), 'a'), /book_reports_title_check/);
    await assert.rejects(insert(THIS_WEEK, 'T', ''), /book_reports_body_check/);
    await assert.rejects(insert(THIS_WEEK, 'T', 'a'.repeat(20_001)), /book_reports_body_check/);
    await insert(THIS_WEEK, 'T', 'a');
    await assert.rejects(insert(THIS_WEEK, 'T', 'b'), /book_reports_week_start_key/);
  },
);
