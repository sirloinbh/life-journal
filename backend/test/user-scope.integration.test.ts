import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

import type express from 'express';
import { Client, Pool } from 'pg';

import { migrate, readMigrations } from '../src/standard/migrations.js';
import { dbIsolated } from '../src/user-scope.js';
import { testPool, withApi } from './helpers.js';

const url = process.env['TEST_DATABASE_URL'];
const SCHEMA = 'test_user_scope';

// The sign-in stand-in: the test names the user in a header.
const asHeader: express.RequestHandler = (req, _res, next) => {
  const id = req.headers['x-test-user'];
  (req as { user?: unknown }).user = { id: typeof id === 'string' ? id : 'nobody' };
  next();
};
const as = (id: string) => ({ 'x-test-user': id });

// A new table must either hold user data (user_id and a forced policy) or be listed here as shared on purpose.
const sharedTables = new Set([
  'schema_migrations',
  'app_settings',
  'feedback',
  'usage_counts',
  'goal_settings',
  'goal_metrics',
  'level_plans',
  'level_results',
  'plan_revisions',
  'sub_goals',
  'goal_links',
]);

// All migrations in a schema of their own, so other test files cannot touch these rows.
async function scratchSchema(t: { after: (fn: () => Promise<void>) => void }) {
  const admin = new Client({ connectionString: url });
  await admin.connect();
  await admin.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
  await admin.query(`CREATE SCHEMA ${SCHEMA}`);
  await admin.query(`SET search_path TO ${SCHEMA}, public`);
  const dir = fileURLToPath(new URL('../../database/migrations/', import.meta.url));
  await migrate(admin, await readMigrations(dir), 323_900);
  const cleanups: (() => Promise<void>)[] = [];
  t.after(async () => {
    for (const cleanup of cleanups) await cleanup();
    await admin.query(`DROP SCHEMA IF EXISTS ${SCHEMA} CASCADE`);
    await admin.end();
  });
  return Object.assign(admin, { cleanups });
}

// #323, project-standards#1321 and #1631: with the database role that row-level security applies to, one user
// cannot read, change, export or restore over another user's rows. Needs a test DB where this role may create roles.
test(
  'one user cannot reach another user’s rows, and a non-owner is refused while the role skips row-level security',
  { skip: !url },
  async (t) => {
    const admin = await scratchSchema(t);
    const role = `ul_${process.pid}`;
    await admin.query(`DROP OWNED BY ${role}`).catch(() => undefined);
    await admin.query(`DROP ROLE IF EXISTS ${role}`);
    await admin.query(`CREATE ROLE ${role} LOGIN PASSWORD 'pw' NOSUPERUSER NOBYPASSRLS`);
    await admin.query(`GRANT USAGE ON SCHEMA ${SCHEMA}, public TO ${role}`);
    await admin.query(`GRANT ALL ON ALL TABLES IN SCHEMA ${SCHEMA} TO ${role}`);
    await admin.query(`GRANT ALL ON ALL SEQUENCES IN SCHEMA ${SCHEMA} TO ${role}`);
    const options = `-c search_path=${SCHEMA},public`;
    const roleUrl = new URL(url ?? '');
    roleUrl.username = role;
    roleUrl.password = 'pw';
    const rolePool = testPool({ connectionString: roleUrl.toString(), options });
    const ownerPool = testPool({ options });
    admin.cleanups.push(async () => {
      await rolePool.end();
      await ownerPool.end();
      await admin.query(`DROP OWNED BY ${role}`);
      await admin.query(`DROP ROLE ${role}`);
    });

    assert.equal(await dbIsolated(rolePool as Pool), true);
    assert.equal(await dbIsolated(ownerPool as Pool), false);

    // Isolated database: every user is let in and sees only their own rows.
    const access = { ownerUserId: 'owner', isolated: true };
    await withApi(
      rolePool,
      async (call) => {
        const created = await call('/api/items', {
          method: 'POST',
          headers: as('user-a'),
          body: { category: 'reading', title: 'A only' },
        });
        assert.equal(created.status, 201);
        const id = created.data['id'];

        const listB = await call('/api/items', { headers: as('user-b') });
        assert.deepEqual(
          JSON.stringify(listB.data).includes('A only'),
          false,
          'B sees nothing of A',
        );
        const read = await call(`/api/items/${String(id)}`, { headers: as('user-b') });
        assert.equal(read.status, 404, 'user B cannot read user A’s item');
        const deleted = await call(`/api/items/${String(id)}`, {
          method: 'DELETE',
          headers: as('user-b'),
        });
        assert.equal(deleted.status, 404, 'user B cannot delete user A’s item');
        const readA = await call(`/api/items/${String(id)}`, { headers: as('user-a') });
        assert.equal(readA.status, 200);

        const exportB = await call('/api/export', { headers: as('user-b') });
        assert.equal(exportB.status, 200);
        const tablesB = exportB.data['tables'] as Record<string, unknown[]>;
        assert.deepEqual(tablesB['items'], [], 'user B’s file holds none of user A’s rows');
        const levelB = exportB.data['level'] as { tables: Record<string, unknown[]> };
        assert.deepEqual(
          Object.values(levelB.tables).flat(),
          [],
          'the owner’s Level data is not in it',
        );
        const exportA = await call('/api/export', { headers: as('user-a') });
        assert.equal((exportA.data['tables'] as Record<string, unknown[]>)['items']?.length, 1);

        // A restore by user B replaces only B’s rows and leaves A’s item.
        const restored = await call('/api/restore', {
          method: 'POST',
          headers: as('user-b'),
          body: exportB.data,
        });
        assert.equal(restored.status, 200);
        const stillA = await call(`/api/items/${String(id)}`, { headers: as('user-a') });
        assert.equal(stillA.status, 200, 'user B’s restore left user A’s item');
        const next = await call('/api/items', {
          method: 'POST',
          headers: as('user-b'),
          body: { category: 'reading', title: 'B new' },
        });
        assert.equal(next.status, 201, 'the id counter was not lowered under user A’s ids');

        for (const path of ['/api/LEVEL', '/api/Level/setup']) {
          assert.equal((await call(path, { headers: as('user-b') })).status, 403, path);
        }
        const level = await call('/api/level', { headers: as('user-b') });
        assert.equal(level.status, 403, 'the single-owner Level module is closed to other users');
      },
      { auth: asHeader, access },
    );

    // A role that skips row-level security: only the owner is let in.
    await withApi(
      ownerPool,
      async (call) => {
        assert.equal((await call('/api/items', { headers: as('user-b') })).status, 403);
        assert.equal((await call('/api/items', { headers: as('owner') })).status, 200);
      },
      { auth: asHeader, access: { ownerUserId: 'owner', isolated: false } },
    );
  },
);

// #323 stage 3: every route family, with two users. User A creates a record in each family; user B must not read,
// change or delete it, B's lists and search hold nothing of A's, and a restore of A's file by B (same ids) is refused
// without touching A's rows.
test('two users keep every route family apart', { skip: !url }, async (t) => {
  const admin = await scratchSchema(t);
  const role = `ur_${process.pid}`;
  await admin.query(`DROP OWNED BY ${role}`).catch(() => undefined);
  await admin.query(`DROP ROLE IF EXISTS ${role}`);
  await admin.query(`CREATE ROLE ${role} LOGIN PASSWORD 'pw' NOSUPERUSER NOBYPASSRLS`);
  await admin.query(`GRANT USAGE ON SCHEMA ${SCHEMA}, public TO ${role}`);
  await admin.query(`GRANT ALL ON ALL TABLES IN SCHEMA ${SCHEMA} TO ${role}`);
  await admin.query(`GRANT ALL ON ALL SEQUENCES IN SCHEMA ${SCHEMA} TO ${role}`);
  const roleUrl = new URL(url ?? '');
  roleUrl.username = role;
  roleUrl.password = 'pw';
  const rolePool = testPool({
    connectionString: roleUrl.toString(),
    options: `-c search_path=${SCHEMA},public`,
  });
  admin.cleanups.push(async () => {
    await rolePool.end();
    await admin.query(`DROP OWNED BY ${role}`);
    await admin.query(`DROP ROLE ${role}`);
  });

  await withApi(
    rolePool,
    async (call) => {
      const a = as('user-a');
      const b = as('user-b');
      const make = async (path: string, body: object) => {
        const res = await call(path, { method: 'POST', headers: a, body });
        assert.equal(res.status, 201, `${path}: ${JSON.stringify(res.data)}`);
        return res.data as { id: number };
      };
      const refused = async (method: string, path: string, body?: object) => {
        const res = await call(path, { method, headers: b, ...(body ? { body } : {}) });
        assert.equal(res.status, 404, `${method} ${path} by user B: ${JSON.stringify(res.data)}`);
      };

      const item = await make('/api/items', { category: 'reading', title: 'Zeta Book' });
      const quote = await make(`/api/items/${String(item.id)}/quotes`, { text: 'Zeta quote' });
      const drink = await make('/api/items', {
        category: 'drink',
        subtype: 'wine',
        title: 'Zeta Drink',
      });
      const log = await make(`/api/items/${String(drink.id)}/logs`, { date: '2026-01-02' });
      const essay = await make('/api/essays', { title: 'Zeta Essay', body: 'text' });
      const week = '2026-11-22';
      const report = await call(`/api/book-reports/${week}`, {
        method: 'PUT',
        headers: a,
        body: { bookTitle: 'Zeta Report', body: 'text' },
      });
      assert.ok(report.status === 201 || report.status === 200, JSON.stringify(report.data));
      assert.equal(
        (await call('/api/terms/wine-merlot/learned', { method: 'PUT', headers: a })).status,
        204,
      );

      const parent = `/api/items/${String(item.id)}`;
      await refused('PATCH', parent, { title: 'Hijack' });
      await refused('GET', `${parent}/quotes`);
      await refused('POST', `${parent}/quotes`, { text: 'B quote' });
      await refused('PATCH', `${parent}/quotes/${String(quote.id)}`, { text: 'Hijack' });
      await refused('DELETE', `${parent}/quotes/${String(quote.id)}`);
      const drinkPath = `/api/items/${String(drink.id)}`;
      await refused('GET', `${drinkPath}/logs`);
      await refused('POST', `${drinkPath}/logs`, { date: '2026-01-03' });
      await refused('PATCH', `${drinkPath}/logs/${String(log.id)}`, { note: 'Hijack' });
      await refused('DELETE', `${drinkPath}/logs/${String(log.id)}`);
      await refused('GET', `${parent}/photos`);
      await refused('GET', `/api/essays/${String(essay.id)}`);
      await refused('PATCH', `/api/essays/${String(essay.id)}`, { title: 'Hijack' });
      await refused('DELETE', `/api/essays/${String(essay.id)}`);
      await refused('GET', `/api/book-reports/${week}`);
      await refused('DELETE', `/api/book-reports/${week}`);

      // B's own learned term is not A's, and B's delete of it leaves A's.
      assert.deepEqual((await call('/api/terms', { headers: b })).data['learned'], []);
      await call('/api/terms/wine-merlot/learned', { method: 'DELETE', headers: b });
      assert.deepEqual((await call('/api/terms', { headers: a })).data['learned'], ['wine-merlot']);

      for (const path of [
        '/api/items',
        '/api/items/names',
        '/api/essays',
        '/api/essays/tags',
        '/api/book-reports',
        '/api/calendar?month=2026-01',
        '/api/stats?year=2026',
        '/api/search?q=Zeta',
      ]) {
        const res = await call(path, { headers: b });
        assert.equal(res.status, 200, `${path}: ${JSON.stringify(res.data)}`);
        assert.equal(
          /Zeta/.test(JSON.stringify(res.data)),
          false,
          `${path} shows user A's data to user B`,
        );
      }
      assert.match(JSON.stringify((await call('/api/search?q=Zeta', { headers: a })).data), /Zeta/);

      // B restores A's file: the ids belong to A, so the database refuses it and nothing of A's changes.
      const fileA = await call('/api/export', { headers: a });
      const foreign = await call('/api/restore', { method: 'POST', headers: b, body: fileA.data });
      assert.ok(foreign.status >= 400 && foreign.status < 500, JSON.stringify(foreign.data));
      const after = await call('/api/export', { headers: a });
      assert.deepEqual(
        (after.data['tables'] as Record<string, unknown[]>)['items'],
        (fileA.data['tables'] as Record<string, unknown[]>)['items'],
        'user A’s items are unchanged',
      );
      assert.equal(
        (await call('/api/items', { headers: b })).data['items'] === undefined
          ? 0
          : ((await call('/api/items', { headers: b })).data['items'] as unknown[]).length,
        0,
        'user B got none of A’s items',
      );
    },
    { auth: asHeader, access: { ownerUserId: 'owner', isolated: true } },
  );
});

test(
  'every table is either shared on purpose or scoped to a user with a forced policy',
  { skip: !url },
  async (t) => {
    const admin = await scratchSchema(t);
    const { rows } = await admin.query<{
      table: string;
      scoped: boolean;
      forced: boolean;
      policy: boolean;
    }>(
      `SELECT c.relname AS table,
            EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid = c.oid AND a.attname = 'user_id' AND NOT a.attisdropped) AS scoped,
            c.relforcerowsecurity AS forced,
            EXISTS (SELECT 1 FROM pg_policy p WHERE p.polrelid = c.oid) AS policy
       FROM pg_class c WHERE c.relkind = 'r' AND c.relnamespace = $1::regnamespace`,
      [SCHEMA],
    );
    const problems = rows.flatMap((row) =>
      sharedTables.has(row.table) || (row.scoped && row.forced && row.policy)
        ? []
        : [
            `${row.table}: no user_id, forced row-level security and policy (add it to 027 or to sharedTables)`,
          ],
    );
    assert.deepEqual(problems, []);
  },
);

test('without OWNER_USER_ID the API refuses to start on a role that skips row-level security', async () => {
  const { accessFromEnv } = await import('../src/user-scope.js');
  const pool = (isolated: boolean) => ({ query: async () => ({ rows: [{ isolated }] }) });
  await assert.rejects(accessFromEnv(pool(false) as never, {}), /OWNER_USER_ID is required/);
  assert.deepEqual(await accessFromEnv(pool(false) as never, { OWNER_USER_ID: 'owner' }), {
    ownerUserId: 'owner',
    isolated: false,
  });
  assert.deepEqual(await accessFromEnv(pool(true) as never, {}), {
    ownerUserId: undefined,
    isolated: true,
  });
});
