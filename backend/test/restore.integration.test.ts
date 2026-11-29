import assert from 'node:assert/strict';
import { test } from 'node:test';

import { readExport } from '../src/export.js';
import { exportFile, replaceRecords } from '../src/restore.js';
import { LEVEL_TABLES, readLevelView } from '../src/standard/level.js';
import { testPool } from './helpers.js';

const url = process.env.TEST_DATABASE_URL;

// Everything runs in one transaction that is rolled back, so other test files that use the same tables
// at the same time see none of it. setval is not transactional, so the sequence is put back at the end.
test(
  'an export restored into an empty database gives the same rows, a refused file changes nothing, and new ids continue',
  { skip: !url },
  async (t) => {
    const pool = testPool();
    t.after(() => pool.end());
    const client = await pool.connect();
    const tables = [
      'items',
      'item_quotes',
      'item_logs',
      'journal_entries',
      'book_reports',
      'audit_log',
      'notion_pages',
      'essays',
    ] as const;
    const sequence = (table: string) => `pg_get_serial_sequence('${table}', 'id')`;
    const started = new Map<string, number>();
    try {
      for (const table of tables) {
        const { rows } = await client.query<{ value: number }>(
          `SELECT COALESCE(pg_sequence_last_value(${sequence(table)}::regclass), 0) AS value`,
        );
        started.set(table, rows[0].value);
      }
      await client.query('BEGIN');
      // Other test files write these tables at the same time; the lock makes them wait until the
      // rollback, so every statement here sees the same rows. Reads still go through.
      await client.query(
        `LOCK TABLE items, item_quotes, item_logs, learned_terms, audit_log, journal_entries,
           journal_entry_items, notion_pages, essays, book_reports IN EXCLUSIVE MODE`,
      );
      const { rows: seeded } = await client.query<{ id: number }>(
        `INSERT INTO items (category, subtype, title, status, cost_krw, planned_date, completed_date,
           details, rating, sub_ratings, review, link, tags, companions, created_at, updated_at)
         VALUES
           ('reading', NULL, ' Spaces kept ', 'wishlist', NULL, '2026-12-24', NULL,
            '{"author": "한강"}', NULL, '{}', NULL, NULL, '{}', '{}', '2026-11-20 10:11:12.123456+09', now()),
           ('stage', 'musical', 'Done, "quoted"', 'done', 150000, NULL, '2026-11-02',
            '{"venue": "Seoul"}', 4.5, '{"story": 4}', E'Line one\\nLine two',
            'https://example.com/', ARRAY['birthday', 'a, "b"'], ARRAY['민지'], '2026-11-02 21:00:00+09', '2026-11-03 08:30:00.5+09'),
           ('drink', 'wine', '샤또 마고', 'done', NULL, NULL, '2026-11-01', '{}', 4, '{}', NULL, NULL,
            '{}', '{}', '2026-11-01 20:00:00+09', '2026-11-01 20:00:00+09')
         RETURNING id`,
      );
      await client.query(
        `INSERT INTO item_quotes (item_id, text, page, note, created_at, updated_at)
         VALUES ($1, E'First line, "quoted"
second line', 12, '메모', '2026-11-21 10:00:00.000007+09', now())`,
        [seeded[0].id],
      );
      await client.query(
        `INSERT INTO item_logs (item_id, logged_on, rating, note, cost_krw, created_at, updated_at)
         VALUES ($1, '2026-11-10', 3.5, '두 번째 잔', 30000, '2026-11-10 22:00:00+09', now())`,
        [seeded[2].id],
      );
      // A journal entry on the day item 3 was completed, titled and linked to it; a second one without title.
      const { rows: entries } = await client.query<{ id: number }>(
        `INSERT INTO journal_entries (entry_date, title, body, created_at, updated_at)
         VALUES ('2026-11-01', '와인 마신 날', E'첫 줄
둘째 줄', '2026-11-01 23:00:00.000005+09', now()),
                ('2026-11-02', NULL, 'No title', now(), now())
         RETURNING id`,
      );
      await client.query(
        `INSERT INTO journal_entry_items (entry_id, item_id, linked_at)
         VALUES ($1, $2, '2026-11-01 23:05:00.000003+09')`,
        [entries[0].id, seeded[2].id],
      );
      await client.query(
        `INSERT INTO book_reports (week_start, item_id, book_title, body, created_at, updated_at)
         VALUES ('2026-11-01', $1, '채식주의자', E'첫 줄\n둘째 줄', '2026-11-07 10:00:00.000007+09', now()),
                ('2026-11-08', NULL, 'No item', 'Plain', now(), now())`,
        [seeded[0].id],
      );
      await client.query(
        `INSERT INTO notion_pages (notion_id, parent_notion_id, kind, title, body, path, notion_edited_at)
         VALUES ('r1', NULL, 'page', 'Top', 'Body', 'Top', '2026-11-20 09:00:00+09'),
                ('r2', 'r1', 'page', 'Child', 'More', 'Top / Child', '2026-11-21 09:00:00+09')`,
      );
      await client.query(
        `INSERT INTO essays (title, body, written_date, status, tags, created_at, updated_at)
         VALUES ('와인 글', E'첫 줄\n둘째 줄', '2026-11-20', 'done', '{wine,글}', '2026-11-20 10:00:00.000007+09', now())`,
      );
      await client.query(
        `INSERT INTO learned_terms (term_id, learned_at) VALUES ('wine-tannin', '2026-11-20 09:00:00.000004+09')
         ON CONFLICT (term_id) DO UPDATE SET learned_at = EXCLUDED.learned_at`,
      );
      await client.query(
        `INSERT INTO audit_log (at, actor_type, client, tool, action, entity, entity_id, before, after)
         VALUES ('2026-11-25 23:59:59.000009+09', 'ai-tool', 'shared-ai', 'life_journal__update_item',
           'update', 'items', $1, '{"title": "옛 제목"}', NULL)`,
        [String(seeded[0].id)],
      );

      // Through JSON, as the file travels: export, then parse the text the way the route does.
      const now = new Date('2026-11-26T00:00:00Z');
      const before = await readExport(client, now);
      const file = exportFile.parse(JSON.parse(JSON.stringify(before)));
      assert.ok(before.tables.items.length >= 3);
      assert.ok(before.tables.item_quotes.length >= 1);
      assert.ok(before.tables.item_logs.length >= 1);
      assert.ok(before.tables.audit_log.length >= 1);
      assert.ok(before.tables.journal_entries.length >= 2);
      assert.ok(before.tables.journal_entry_items.length >= 1);
      assert.ok(before.tables.notion_pages.length >= 2);
      assert.ok(before.tables.essays.length >= 1);
      assert.ok(before.tables.book_reports.length >= 2);

      // An empty database, as after `docker compose down -v` and the migrations.
      await client.query('DELETE FROM learned_terms');
      await client.query('DELETE FROM book_reports');
      await client.query('DELETE FROM journal_entries');
      await client.query('DELETE FROM items');
      await client.query('DELETE FROM audit_log');
      await client.query('DELETE FROM notion_pages');
      await client.query('DELETE FROM essays');
      const { level: levelSummary, ...restored } = await replaceRecords(client, file);
      assert.equal(levelSummary?.restored, true);
      assert.deepEqual(restored, {
        items: before.tables.items.length,
        item_quotes: before.tables.item_quotes.length,
        item_logs: before.tables.item_logs.length,
        learned_terms: before.tables.learned_terms.length,
        audit_log: before.tables.audit_log.length,
        journal_entries: before.tables.journal_entries.length,
        journal_entry_items: before.tables.journal_entry_items.length,
        notion_pages: before.tables.notion_pages.length,
        essays: before.tables.essays.length,
        book_reports: before.tables.book_reports.length,
      });
      assert.deepEqual(await readExport(client, now), before);

      // A restore replaces the entries too, and keeps every link with its entry and item.
      const { rows: linked } = await client.query<{ count: number }>(
        'SELECT count(*)::int AS count FROM journal_entry_items',
      );
      assert.equal(linked[0].count, before.tables.journal_entry_items.length);

      // One invalid row (a rating the CHECK refuses) rolls the whole restore back.
      await client.query('SAVEPOINT broken');
      const broken = structuredClone(file);
      broken.tables.items[0].title = 'Changed before the bad row';
      broken.tables.items.push({
        ...broken.tables.items[0],
        id: Math.max(...broken.tables.items.map(({ id }) => id)) + 1,
        status: 'done',
        completed_date: '2026-11-01',
        rating: 4.3,
      });
      await assert.rejects(replaceRecords(client, broken), { code: '23514' });
      await client.query('ROLLBACK TO SAVEPOINT broken');
      assert.deepEqual(await readExport(client, now), before);

      // Each sequence continues after the largest restored id.
      const largest = (rows: readonly { id: number }[]) => Math.max(...rows.map(({ id }) => id));
      const { rows: item } = await client.query<{ id: number }>(
        "INSERT INTO items (category, title) VALUES ('reading', 'After the restore') RETURNING id",
      );
      assert.equal(item[0].id, largest(file.tables.items) + 1);
      const { rows: quote } = await client.query<{ id: number }>(
        "INSERT INTO item_quotes (item_id, text) VALUES ($1, 'After the restore') RETURNING id",
        [item[0].id],
      );
      assert.equal(quote[0].id, largest(file.tables.item_quotes) + 1);
      const { rows: log } = await client.query<{ id: number }>(
        "INSERT INTO item_logs (item_id, logged_on) VALUES ($1, '2026-11-26') RETURNING id",
        [item[0].id],
      );
      assert.equal(log[0].id, largest(file.tables.item_logs) + 1);
      const { rows: journal } = await client.query<{ id: number }>(
        "INSERT INTO journal_entries (entry_date, body) VALUES ('2000-01-01', 'After the restore') RETURNING id",
      );
      assert.equal(journal[0].id, largest(file.tables.journal_entries) + 1);
      const { rows: page } = await client.query<{ id: number }>(
        "INSERT INTO notion_pages (notion_id, title, path, notion_edited_at) VALUES ('after', 'After', 'After', now()) RETURNING id",
      );
      assert.equal(page[0].id, largest(file.tables.notion_pages) + 1);
      const { rows: essay } = await client.query<{ id: number }>(
        "INSERT INTO essays (title, written_date) VALUES ('After', '2026-11-27') RETURNING id",
      );
      assert.equal(essay[0].id, largest(file.tables.essays) + 1);
      const { rows: report } = await client.query<{ id: number }>(
        "INSERT INTO book_reports (week_start, book_title, body) VALUES ('2000-01-02', 'After', 'After the restore') RETURNING id",
      );
      assert.equal(report[0].id, largest(file.tables.book_reports) + 1);
      const { rows: entry } = await client.query<{ id: number }>(
        "INSERT INTO audit_log (actor_type, action, entity) VALUES ('user', 'create', 'items') RETURNING id",
      );
      assert.equal(entry[0].id, largest(file.tables.audit_log) + 1);
    } finally {
      // Released here, not in t.after: pool.end() waits for every client, so the run would never end.
      try {
        await client.query('ROLLBACK');
        // The restore moved the sequences; put them back, never below where they were or below a row.
        for (const table of tables) {
          await client.query(
            `SELECT setval(${sequence(table)}, GREATEST((SELECT max(id) FROM ${table}), $1::bigint, 1))`,
            [started.get(table) ?? 0],
          );
        }
      } finally {
        client.release();
      }
    }
  },
);

// The Level data (project-standards#1283) travels in the optional `level` section of the file.
test(
  'the Level data restores into an empty database with the same view, a file without the section leaves it, a broken section is refused',
  { skip: !url },
  async (t) => {
    const pool = testPool();
    t.after(() => pool.end());
    const client = await pool.connect();
    const sequenced = LEVEL_TABLES.filter((table) => table !== 'goal_settings');
    const started = new Map<string, number>();
    try {
      for (const table of sequenced) {
        const { rows } = await client.query<{ value: number }>(
          `SELECT COALESCE(pg_sequence_last_value(pg_get_serial_sequence('${table}', 'id')::regclass), 0) AS value`,
        );
        started.set(table, rows[0].value);
      }
      await client.query('BEGIN');
      await client.query(
        `LOCK TABLE items, item_quotes, item_logs, learned_terms, audit_log, journal_entries,
           journal_entry_items, notion_pages, essays, book_reports, ${LEVEL_TABLES.join(', ')} IN EXCLUSIVE MODE`,
      );
      for (const table of [...LEVEL_TABLES].reverse()) await client.query(`DELETE FROM ${table}`);
      // Made-up numbers: a "Lift total" metric from 100 to 210 kg.
      await client.query(
        "INSERT INTO goal_settings (lv0_start, lv1_start, fixed_on) VALUES ('2020-01-01', '2021-01-01', '2020-01-02')",
      );
      const {
        rows: [metric],
      } = await client.query<{ id: number }>(
        `INSERT INTO goal_metrics (key, label, kind, unit, rounding_unit, curve, baseline, final_value)
         VALUES ('lift', 'Lift total', 'curve', 'kg', 5, 'linear', 100, 210) RETURNING id`,
      );
      await client.query(
        `INSERT INTO level_plans (version, metric_id, level, start_date, end_date, target, items)
         VALUES (1, $1, 1, '2021-01-01', '2021-04-01', 110, '[]'), (1, $1, 2, '2021-04-01', '2021-07-01', 120, '[]')`,
        [metric.id],
      );
      await client.query(
        `INSERT INTO level_results (metric_id, level, value, measured_on)
         VALUES ($1, 1, 112.5, '2021-02-01')`,
        [metric.id],
      );
      await client.query(
        `INSERT INTO plan_revisions (version, metric_id, level, field, old_value, new_value, reason, revised_on)
         VALUES (2, $1, 2, 'target', '120', '125', 'Test change', '2021-03-01')`,
        [metric.id],
      );
      await client.query(
        `INSERT INTO sub_goals (level, title, start_date, deadline, metric_id, target)
         VALUES (1, 'Test block', '2021-01-01', '2021-02-01', $1, 105)`,
        [metric.id],
      );
      await client.query(
        "INSERT INTO goal_links (level, target_project, target_level, kind, label) VALUES (1, 'workout-memo', 2, 'related', 'Test link')",
      );

      const now = new Date('2026-11-26T00:00:00Z');
      const today = '2021-03-01';
      const before = await readExport(client, now);
      assert.equal(before.level.tables.level_results.length, 1);
      const viewBefore = await readLevelView(client, today);
      const file = exportFile.parse(JSON.parse(JSON.stringify(before)));

      // Without the section the Level tables stay as they are.
      const { level: _dropped, ...withoutLevel } = file;
      const kept = await replaceRecords(client, withoutLevel);
      assert.equal(kept.level, undefined);
      assert.deepEqual((await readExport(client, now)).level, before.level);

      // With it, an empty Level database comes back the same.
      for (const table of [...LEVEL_TABLES].reverse()) await client.query(`DELETE FROM ${table}`);
      const restored = await replaceRecords(client, file);
      assert.equal(restored.level?.restored, true);
      assert.equal(restored.level?.added.level_results, 1);
      assert.deepEqual((await readExport(client, now)).level, before.level);
      assert.deepEqual(await readLevelView(client, today), viewBefore);

      // A broken section is refused before anything changes.
      for (const level of [{ version: 9, tables: {} }, { version: 1 }]) {
        assert.equal(
          exportFile.safeParse({ ...JSON.parse(JSON.stringify(before)), level }).success,
          false,
        );
      }
    } finally {
      try {
        await client.query('ROLLBACK');
        for (const table of sequenced) {
          await client.query(
            `SELECT setval(pg_get_serial_sequence('${table}', 'id'), GREATEST((SELECT max(id) FROM ${table}), $1::bigint, 1))`,
            [started.get(table) ?? 0],
          );
        }
      } finally {
        client.release();
      }
    }
  },
);
