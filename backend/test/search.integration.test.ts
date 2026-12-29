import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { test } from 'node:test';

import { searchSql } from '../src/search.js';
import { testPool, withCheckedApi } from './helpers.js';

const url = process.env['TEST_DATABASE_URL'];
const SCHEMA = 'test_search';

const migration = (file: string) =>
  readFile(new URL(`../../database/migrations/${file}`, import.meta.url), 'utf8');

// #277: a word from a saved record finds the record, in its own schema so this file does not depend on the shared one.
test(
  'a word from a saved item and essay finds it; % matches literally',
  { skip: !url },
  async (t) => {
    const setup = testPool({ max: 1 });
    await setup.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE; CREATE SCHEMA ${SCHEMA}`);
    await setup.query(`SET search_path TO ${SCHEMA}`);
    for (const file of [
      '001_initial.sql',
      '002_items.sql',
      '004_item_review.sql',
      '010_item_tags_companions.sql',
      '015_essays.sql',
      '025_search_trigram_index.sql',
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
    await pool.query(
      `INSERT INTO items (category, title, tags) VALUES ('reading', 'Dune', ARRAY['scifi'])`,
    );
    await pool.query(
      `INSERT INTO essays (title, body, written_date) VALUES ('Morning', 'A walk with zebra stripes', '2026-11-01')`,
    );
    await withCheckedApi(pool, async (call) => {
      const zebra = (await call('/api/search?q=ZEBRA')).data['results'] as {
        title: string;
        href: string;
      }[];
      assert.deepEqual(zebra.map((r) => r.href).sort(), ['/essays/1']);
      const dune = (await call('/api/search?q=scifi%20dune')).data['results'] as { href: string }[];
      assert.deepEqual(
        dune.map((r) => r.href),
        ['/bucket-list/reading#item-1'],
      );
      // #428: a title longer than the table's search term still has a working link.
      const { rows } = await pool.query<{ id: number }>(
        `INSERT INTO items (category, title) VALUES ('travel', $1) RETURNING id`,
        [`Quokka ${'x'.repeat(190)}`],
      );
      const long = (await call('/api/search?q=quokka')).data['results'] as { href: string }[];
      assert.deepEqual(
        long.map((r) => r.href),
        [`/bucket-list/travel#item-${String(rows[0]?.id)}`],
      );
      assert.deepEqual((await call('/api/search?q=%25')).data['results'], []);
    });
  },
);

// #330 Korean text and a detail value are found, and the query uses the trigram index (a seq scan is switched off,
// because a tiny table is always cheaper to scan).
test(
  'search finds Korean text and a detail value, and the trigram indexes answer it',
  { skip: !url },
  async (t) => {
    const schema = 'test_search_trgm';
    const setup = testPool({ max: 1 });
    await setup.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE; CREATE SCHEMA ${schema}`);
    await setup.query(`SET search_path TO ${schema}`);
    for (const file of [
      '001_initial.sql',
      '002_items.sql',
      '004_item_review.sql',
      '010_item_tags_companions.sql',
      '015_essays.sql',
      '025_search_trigram_index.sql',
    ]) {
      await setup.query(await migration(file));
    }
    await setup.end();
    const pool = testPool({ options: `-c search_path=${schema}` });
    t.after(async () => {
      try {
        await pool.query(`DROP SCHEMA IF EXISTS ${schema} CASCADE`);
      } finally {
        await pool.end();
      }
    });
    await pool.query(
      `INSERT INTO items (category, title, details) VALUES ('reading', '파친코', '{"author": "이민진"}')`,
    );
    await pool.query(
      `INSERT INTO essays (title, body, written_date) VALUES ('아침', '창가에 앉아 커피를 마셨다', '2026-11-01')`,
    );
    await withCheckedApi(pool, async (call) => {
      const hrefs = async (q: string) =>
        (
          (await call(`/api/search?q=${encodeURIComponent(q)}`)).data['results'] as {
            href: string;
          }[]
        )
          .map((r) => r.href)
          .sort();
      assert.deepEqual(await hrefs('파친코'), ['/bucket-list/reading#item-1']);
      assert.deepEqual(await hrefs('이민진'), ['/bucket-list/reading#item-1']);
      assert.deepEqual(await hrefs('커피'), ['/essays/1']);
      assert.deepEqual(await hrefs('이민진 파친코'), ['/bucket-list/reading#item-1']);
    });
    const client = await pool.connect();
    try {
      await client.query('SET enable_seqscan = off');
      await client.query('SET enable_indexscan = off');
      const { rows } = await client.query<Record<string, string>>(`EXPLAIN ${searchSql(1)}`, [
        '%파친코%',
      ]);
      const plan = rows.map((row) => row['QUERY PLAN']).join('\n');
      assert.match(plan, /essays_search_trgm_idx/);
      assert.match(plan, /items_search_trgm_idx/);
    } finally {
      client.release();
    }
  },
);
