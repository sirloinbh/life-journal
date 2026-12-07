import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { test } from 'node:test';

import type { Pool } from 'pg';

import { createApp } from '../src/app.js';
import { type Cell, readXlsx, writeXlsx } from '../src/xlsx.js';
import { testPool } from './helpers.js';
import { listenLocally } from './standard/api.js';

const url = process.env['TEST_DATABASE_URL'];
const SCHEMA = 'test_items_excel';
const TODAY = '2026-11-29';
const XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';

const migration = (file: string) =>
  readFile(new URL(`../../database/migrations/${file}`, import.meta.url), 'utf8');

// The items table in its own schema, so other test files that empty the shared table cannot change what this one sees.
async function scratchPool(t: { after: (fn: () => Promise<void>) => void }) {
  const setup = testPool({ max: 1 });
  await setup.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE; CREATE SCHEMA ${SCHEMA}`);
  await setup.query(`SET search_path TO ${SCHEMA}`);
  for (const file of [
    '002_items.sql',
    '003_item_ratings.sql',
    '004_item_review.sql',
    '005_item_link.sql',
    '007_coffee_category.sql',
    '009_items_check_names.sql',
    '010_item_tags_companions.sql',
    '019_restaurant_shopping_categories.sql',
  ]) {
    await setup.query(await migration(file));
  }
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

async function withServer(pool: Pool, run: (base: string) => Promise<void>) {
  const server = createServer(createApp(pool, { today: () => TODAY }));
  const port = await listenLocally(server);
  try {
    await run(`http://127.0.0.1:${port}`);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((error) => (error ? reject(error) : resolve())),
    );
  }
}

const upload = (base: string, body: Uint8Array | string) =>
  fetch(`${base}/api/items/import`, {
    method: 'POST',
    headers: { 'Content-Type': XLSX },
    body: body as BodyInit,
  });

const sheetFile = (name: string, rows: Cell[][]) => writeXlsx([{ name, rows }]);

async function titles(pool: Pool) {
  const { rows } = await pool.query<{ category: string; title: string }>(
    'SELECT category, title FROM items ORDER BY id',
  );
  return rows.map(({ category, title }) => `${category}:${title}`);
}

test(
  'the export imports into an empty database as the same items, and the files download as .xlsx',
  { skip: !url },
  async (t) => {
    const pool = await scratchPool(t);
    await pool.query(
      `INSERT INTO items (category, subtype, title, status, cost_krw, planned_date, completed_date, details,
         rating, sub_ratings, review, link, tags, companions) VALUES
       ('reading', NULL, '데미안', 'done', 12000, NULL, '2026-10-01', '{"author": "헤세"}', 4.5,
        '{"content": 5}', 'Line one
Line two', 'https://example.com/b', ARRAY['classic', 'german'], ARRAY['민지']),
       ('screen', 'drama', '시그널', 'wishlist', NULL, '2026-12-24', NULL, '{}', NULL, '{}', NULL, NULL, '{}', '{}'),
       ('drink', 'wine', '샤블리', 'done', 45000, NULL, '2026-11-02', '{"vintage": 2019, "region": "부르고뉴"}',
        4, '{"aroma": 4.5}', NULL, NULL, ARRAY['white'], '{}'),
       ('restaurant', NULL, '노가리집', 'wishlist', NULL, NULL, NULL, '{"area": "을지로"}', NULL, '{}', NULL,
        'https://naver.me/abc', '{}', '{}'),
       ('shopping', NULL, '키보드', 'wishlist', 89000, NULL, NULL, '{"shop": "쿠팡"}', NULL, '{}', NULL,
        'https://www.coupang.com/vp/products/1', '{}', '{}')`,
    );
    const before = (
      await pool.query(
        `SELECT category, subtype, title, status, cost_krw, planned_date, completed_date, details, rating,
           sub_ratings, review, link, tags, companions FROM items ORDER BY category, title`,
      )
    ).rows;
    await withServer(pool, async (base) => {
      const exported = await fetch(`${base}/api/items/export.xlsx`);
      assert.equal(exported.status, 200);
      assert.equal(exported.headers.get('content-type'), XLSX);
      assert.match(
        exported.headers.get('content-disposition') ?? '',
        /life-journal-items-2026-11-29\.xlsx/,
      );
      const file = new Uint8Array(await exported.arrayBuffer());
      const sheets = readXlsx(file);
      assert.equal(sheets.length, 9);
      assert.equal(sheets.find(({ name }) => name === 'Reading')!.rows[1]![0], '데미안');

      await pool.query('DELETE FROM items');
      const imported = await upload(base, file);
      assert.equal(imported.status, 200);
      assert.deepEqual(await imported.json(), {
        added: 5,
        skipped: 0,
        byCategory: { reading: 1, screen: 1, drink: 1, restaurant: 1, shopping: 1 },
      });
      const after = (
        await pool.query(
          `SELECT category, subtype, title, status, cost_krw, planned_date, completed_date, details, rating,
             sub_ratings, review, link, tags, companions FROM items ORDER BY category, title`,
        )
      ).rows;
      assert.deepEqual(after, before);

      const template = await fetch(`${base}/api/items/template.xlsx`);
      assert.equal(template.status, 200);
      assert.equal(template.headers.get('content-type'), XLSX);
    });
  },
);

test(
  'the template imports as its example rows, and importing it again skips them',
  { skip: !url },
  async (t) => {
    const pool = await scratchPool(t);
    await withServer(pool, async (base) => {
      const template = new Uint8Array(
        await (await fetch(`${base}/api/items/template.xlsx`)).arrayBuffer(),
      );
      const first = await upload(base, template);
      assert.equal(first.status, 200);
      assert.deepEqual(await first.json(), {
        added: 8,
        skipped: 0,
        byCategory: {
          reading: 1,
          screen: 1,
          stage: 1,
          drink: 1,
          travel: 1,
          coffee: 1,
          restaurant: 1,
          shopping: 1,
        },
      });
      const again = await upload(base, template);
      assert.deepEqual(await again.json(), { added: 0, skipped: 8, byCategory: {} });
      assert.equal((await titles(pool)).length, 8);
    });
  },
);

test(
  'rows with the same category and title as an existing item or an earlier row are skipped, never changed',
  { skip: !url },
  async (t) => {
    const pool = await scratchPool(t);
    await pool.query(
      `INSERT INTO items (category, title, cost_krw) VALUES ('reading', 'Existing', 1000)`,
    );
    await withServer(pool, async (base) => {
      const response = await upload(
        base,
        sheetFile('Reading', [
          ['Title', 'Cost (KRW)'],
          ['Existing', 99999],
          ['New', 2000],
          ['New', 3000],
        ]),
      );
      assert.deepEqual(await response.json(), {
        added: 1,
        skipped: 2,
        byCategory: { reading: 1 },
      });
      const { rows } = await pool.query('SELECT title, cost_krw FROM items ORDER BY id');
      assert.deepEqual(rows, [
        { title: 'Existing', cost_krw: 1000 },
        { title: 'New', cost_krw: 2000 },
      ]);
    });
  },
);

test(
  'one bad row stops the whole import: nothing is added and the answer names the sheet and row',
  { skip: !url },
  async (t) => {
    const pool = await scratchPool(t);
    await withServer(pool, async (base) => {
      const response = await upload(
        base,
        sheetFile('Reading', [
          ['Title', 'Cost (KRW)'],
          ['Fine', 1000],
          ['Broken', 'free'],
        ]),
      );
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), {
        error:
          'Nothing was imported. Reading, row 3: Cost must be a whole number of won, 0 or more',
        errors: [
          {
            sheet: 'Reading',
            row: 3,
            message: 'Cost must be a whole number of won, 0 or more',
          },
        ],
      });
      assert.deepEqual(await titles(pool), []);
    });
  },
);

test(
  'an empty body, text that is not a workbook, and a file over the limit are refused',
  { skip: !url },
  async (t) => {
    const pool = await scratchPool(t);
    await withServer(pool, async (base) => {
      const empty = await upload(base, '');
      assert.equal(empty.status, 400);
      assert.deepEqual(await empty.json(), { error: 'Choose an .xlsx file to import' });

      const text = await upload(base, 'not a workbook');
      assert.equal(text.status, 400);
      assert.deepEqual(await text.json(), { error: 'The file is not a valid .xlsx workbook' });

      const huge = await upload(base, new Uint8Array(6 * 1024 * 1024));
      assert.equal(huge.status, 413);
      assert.deepEqual(await titles(pool), []);
    });
  },
);
