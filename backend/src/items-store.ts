import type { Pool, PoolClient } from 'pg';

import { CATEGORY_KEYS } from './contract.js';
import { keepLoggedItemInLogCategory } from './item-logs.js';
import { keepQuotedItemInReading } from './item-quotes.js';
import {
  DEFAULT_PAGE_SIZE,
  itemPatch,
  listQuery,
  type ParsedItem,
  parseItem,
} from './items-schema.js';
import { withTransaction } from './standard/db.js';
import { HttpError } from './standard/http.js';

// The database handle the list query runs on: the pool for the route and the AI tool, a client in a transaction.
export type Db = Pick<Pool, 'query'> | PoolClient;

// Every column except companions, which are personal data and never reach the AI tools (#215).
const SHARED_COLUMNS = `id, category, subtype, title, status, cost_krw AS "costKrw",
  planned_date AS "plannedDate", completed_date AS "completedDate", details,
  rating::float8 AS rating, sub_ratings AS "subRatings", review, link, tags,
  created_at AS "createdAt", updated_at AS "updatedAt"`;
export const COLUMNS = `${SHARED_COLUMNS}, companions`;

export const notFound = () => new HttpError(404, 'Item not found');

const SORT_COLUMNS = {
  title: 'title',
  // Menu order: the keys are English, so their alphabetical order means nothing on screen.
  category: `array_position(ARRAY[${CATEGORY_KEYS.map((key) => `'${key}'`).join(', ')}], category)`,
  status: 'status',
  costKrw: 'cost_krw',
  plannedDate: 'planned_date',
  completedDate: 'completed_date',
  rating: 'rating',
  createdAt: 'created_at',
};

function listSql(input: unknown, columns = COLUMNS) {
  const query = listQuery.parse(input);
  if (query.from && query.to && query.from > query.to) {
    throw new HttpError(400, 'Start date cannot be after end date');
  }
  if (query.costMin !== undefined && query.costMax !== undefined && query.costMin > query.costMax) {
    throw new HttpError(400, 'Minimum cost cannot be greater than maximum cost');
  }
  const params: unknown[] = [];
  const where: string[] = [];
  const param = (value: unknown) => `$${params.push(value)}`;
  if (query.q) {
    const pattern = param(`%${query.q.replace(/[\\%_]/g, '\\$&')}%`);
    where.push(`(title ILIKE ${pattern} ESCAPE '\\'
      OR EXISTS (SELECT 1 FROM jsonb_each_text(details) AS field
                 WHERE field.value ILIKE ${pattern} ESCAPE '\\'))`);
  }
  if (query.category) where.push(`category = ${param(query.category)}`);
  if (query.status) where.push(`status = ${param(query.status)}`);
  // A done item happened on its completed date; anything else is planned.
  if (query.from) where.push(`COALESCE(completed_date, planned_date) >= ${param(query.from)}`);
  if (query.to) where.push(`COALESCE(completed_date, planned_date) <= ${param(query.to)}`);
  if (query.costMin !== undefined) where.push(`cost_krw >= ${param(query.costMin)}`);
  if (query.costMax !== undefined) where.push(`cost_krw <= ${param(query.costMax)}`);
  // Whole names in any letter case, the way the lists are kept unique (migration 010).
  for (const [column, name] of [
    ['tags', query.tag],
    ['companions', query.companion],
  ] as const) {
    if (name) {
      where.push(`EXISTS (SELECT 1 FROM unnest(${column}) AS name
                  WHERE lower(name) = lower(${param(name)}))`);
    }
  }
  const direction = query.order === 'asc' ? 'ASC' : 'DESC';
  const filter = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';
  // id breaks ties, so every row has one place in the order and offset pages neither repeat nor skip rows.
  const order = `ORDER BY ${SORT_COLUMNS[query.sort]} ${direction} NULLS LAST, id DESC`;
  return {
    page: (limit: number, offset: number) => ({
      text: `SELECT ${columns} FROM items ${filter} ${order}
        LIMIT ${param(Math.trunc(limit))} OFFSET ${param(Math.trunc(offset))}`,
      params,
    }),
    count: { text: `SELECT count(*)::int AS total FROM items ${filter}`, params: [...params] },
    query,
  };
}

// The AI tool list_items: the first `limit` items (project-standards#711), without companions (#215).
export async function listItems(db: Db, query: unknown, limit: number) {
  const { text, params } = listSql(query, SHARED_COLUMNS).page(limit, 0);
  const { rows } = await db.query(text, params);
  return { items: rows };
}

// The route (#144): one page, the offset of the next page (null on the last one), and the number of matching items.
export async function listItemsPage(db: Db, input: unknown) {
  const sql = listSql(input);
  const offset = sql.query.offset ?? 0;
  const page = sql.page(sql.query.limit ?? DEFAULT_PAGE_SIZE, offset);
  const [{ rows }, counted] = await Promise.all([
    db.query(page.text, page.params),
    db.query<{ total: number }>(sql.count.text, sql.count.params),
  ]);
  const total = counted.rows[0]?.total ?? 0;
  const next = offset + rows.length;
  return { items: rows, nextOffset: rows.length > 0 && next < total ? next : null, total };
}

/** Inserts one checked item and returns the stored row. */
export async function insertItem(db: Db, item: ParsedItem) {
  const { rows } = await db.query(
    `INSERT INTO items
       (category, subtype, title, status, cost_krw, planned_date, completed_date, details,
        rating, sub_ratings, review, link, tags, companions)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
     RETURNING ${COLUMNS}`,
    [
      item.category,
      item.subtype,
      item.title,
      item.status,
      item.costKrw,
      item.plannedDate,
      item.completedDate,
      item.details,
      item.rating,
      item.subRatings,
      item.review,
      item.link,
      item.tags,
      item.companions,
    ],
  );
  return rows[0];
}

/** One item by id, or a 404. */
export async function findItem(db: Db, id: number) {
  const { rows } = await db.query(`SELECT ${COLUMNS} FROM items WHERE id = $1`, [id]);
  if (rows.length === 0) throw notFound();
  return rows[0];
}

// #237: the tags and companions already used, for the table filters to pick from. Names that differ only in
// letter case count as one, shown as spelled first alphabetically; the most used come first.
export async function listUsedNames(db: Db) {
  const names = async (column: 'tags' | 'companions') => {
    const { rows } = await db.query<{ name: string }>(
      `SELECT min(name) AS name FROM items, unnest(${column}) AS name
       GROUP BY lower(name) ORDER BY count(*) DESC, min(name)`,
    );
    return rows.map(({ name }) => name);
  };
  const [tags, companions] = await Promise.all([names('tags'), names('companions')]);
  return { tags, companions };
}

/** PATCH: reads the row, merges the change, checks the whole item again and writes it, in one transaction. */
export async function patchItem(
  pool: Pool,
  id: number,
  patch: ReturnType<typeof itemPatch.parse>,
  today: string,
) {
  return withTransaction(pool, async (client: PoolClient) => {
    const { rows: current } = await client.query(
      `SELECT ${COLUMNS} FROM items WHERE id = $1 FOR UPDATE`,
      [id],
    );
    if (current.length === 0) throw notFound();
    const {
      category,
      subtype,
      title,
      status,
      costKrw,
      plannedDate,
      completedDate,
      details,
      rating,
      subRatings,
      review,
      link,
      tags,
      companions,
    } = current[0];
    const item = parseItem(
      {
        category,
        subtype,
        title,
        status,
        costKrw,
        plannedDate,
        completedDate,
        details,
        rating,
        subRatings,
        review,
        link,
        tags,
        companions,
        ...patch,
      },
      today,
    );
    await keepQuotedItemInReading(client, id, category as string, item.category);
    await keepLoggedItemInLogCategory(client, id, category as string, item.category);
    const { rows } = await client.query(
      `UPDATE items
       SET category = $2, subtype = $3, title = $4, status = $5, cost_krw = $6,
           planned_date = $7, completed_date = $8, details = $9, rating = $10,
           sub_ratings = $11, review = $12, link = $13, tags = $14, companions = $15,
           updated_at = now()
       WHERE id = $1
       RETURNING ${COLUMNS}`,
      [
        id,
        item.category,
        item.subtype,
        item.title,
        item.status,
        item.costKrw,
        item.plannedDate,
        item.completedDate,
        item.details,
        item.rating,
        item.subRatings,
        item.review,
        item.link,
        item.tags,
        item.companions,
      ],
    );
    return rows[0];
  });
}

/** Deletes an item and returns the object keys of its photos, which the caller removes from storage (#29). */
export async function deleteItem(db: Db, id: number) {
  // The photo rows go with the item (ON DELETE CASCADE); their objects in S3 are removed afterwards.
  const { rows: photoKeys } = await db.query<{ key: string }>(
    'SELECT object_key AS key FROM item_photos WHERE item_id = $1',
    [id],
  );
  const { rowCount } = await db.query('DELETE FROM items WHERE id = $1', [id]);
  if (rowCount === 0) throw notFound();
  return photoKeys.map(({ key }) => key);
}
