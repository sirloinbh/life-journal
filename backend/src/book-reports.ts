import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod/v4';

import { HttpError } from './standard/http.js';
import { isStorable } from './validation.js';

// #272: one book report per week. The week starts on a Sunday (like the calendar), the title is 1 to 200
// characters, the text is 1 to 20,000 characters, and a week after the current one is refused. A report may
// point at a reading item; deleting the item keeps the report.

const MAX_TITLE_LENGTH = 200;
const MAX_BODY_LENGTH = 20_000;
const MAX_RANGE_ROWS = 500;

const COLUMNS = `week_start AS "weekStart", item_id AS "itemId", book_title AS "bookTitle", body,
  created_at AS "createdAt", updated_at AS "updatedAt"`;

// #436: the list goes to the start page and is asked again after each save, so it carries no full text: only the first
// line, cut at 120 characters, and the length of the text without the white space around it.
const EXCERPT_LENGTH = 120;
const SUMMARIES = `SELECT week_start AS "weekStart", item_id AS "itemId", book_title AS "bookTitle",
    CASE WHEN char_length(line) > ${EXCERPT_LENGTH} THEN left(line, ${EXCERPT_LENGTH}) || '…' ELSE line END AS excerpt,
    char_length(trimmed) AS "textLength"
  FROM book_reports
  CROSS JOIN LATERAL (SELECT btrim(body, E' \\t\\r\\n') AS trimmed) AS whole
  CROSS JOIN LATERAL (SELECT split_part(trimmed, E'\\n', 1) AS line) AS first_line`;

const isRealDate = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value < '0001-01-01') return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
};

const sundayOf = (date: string) => {
  const day = new Date(`${date}T00:00:00Z`);
  day.setUTCDate(day.getUTCDate() - day.getUTCDay());
  return day.toISOString().slice(0, 10);
};

const dateMessage = 'Date must be a real date in YYYY-MM-DD format';
const realDate = z.string({ error: dateMessage }).refine(isRealDate, dateMessage);
export const reportWeek = realDate.refine(
  (value) => !isRealDate(value) || sundayOf(value) === value,
  'Week must start on a Sunday',
);

const LINE_BREAKS = /\r\n?|[\u0085\u2028\u2029]/g;
const LINE_FEED = String.fromCharCode(10);

export const reportInput = z.strictObject(
  {
    itemId: z
      .number({ error: 'Item must be an id' })
      .int('Item must be an id')
      .positive('Item must be an id')
      .nullable()
      .optional()
      .transform((value) => value ?? null),
    bookTitle: z
      .string({
        error: (issue) =>
          issue.input === undefined ? 'Book title is required' : 'Book title must be text',
      })
      .trim()
      .refine((value) => value.length > 0, 'Book title is required')
      .refine(
        (value) => value.length <= MAX_TITLE_LENGTH,
        `Book title must be ${MAX_TITLE_LENGTH} characters or fewer`,
      )
      .refine(isStorable, 'Book title contains a character that is not allowed'),
    body: z
      .string({
        error: (issue) =>
          issue.input === undefined ? 'Report text is required' : 'Report text must be text',
      })
      .transform((value) => value.replace(LINE_BREAKS, LINE_FEED).trim())
      .refine((value) => value.length > 0, 'Report text is required')
      .refine(
        (value) => value.length <= MAX_BODY_LENGTH,
        `Report text must be ${MAX_BODY_LENGTH.toLocaleString('en-US')} characters or fewer`,
      )
      .refine(isStorable, 'Report text contains a character that is not allowed'),
  },
  {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? 'The request contains an unknown field'
        : issue.input === undefined
          ? 'Request body is required'
          : 'Request body is not valid',
  },
);

export const reportListQuery = z.strictObject(
  {
    from: realDate.optional(),
    to: realDate.optional(),
  },
  {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? 'The book report request contains an unknown filter'
        : 'Book report filters are not valid',
  },
);

const notFound = () => new HttpError(404, 'Book report not found');

export function createBookReportsRouter(pool: Pool, today: () => string) {
  const router = Router();

  // Newest week first, in a date range (both ends included); a missing end leaves that side open. Summaries only (#436).
  router.get('/', async (req, res) => {
    const { from, to } = reportListQuery.parse(req.query);
    const { rows } = await pool.query(
      `${SUMMARIES}
       WHERE ($1::date IS NULL OR week_start >= $1) AND ($2::date IS NULL OR week_start <= $2)
       ORDER BY week_start DESC LIMIT ${MAX_RANGE_ROWS}`,
      [from ?? null, to ?? null],
    );
    res.json({ reports: rows });
  });

  router.get('/:week', async (req, res) => {
    const week = reportWeek.parse(req.params.week);
    const { rows } = await pool.query(`SELECT ${COLUMNS} FROM book_reports WHERE week_start = $1`, [
      week,
    ]);
    if (rows.length === 0) throw notFound();
    res.json(rows[0]);
  });

  // Saving again for the same week replaces its one report: 201 when it was new, 200 otherwise.
  router.put('/:week', async (req, res) => {
    const week = reportWeek.parse(req.params.week);
    const { itemId, bookTitle, body } = reportInput.parse(req.body);
    if (week > sundayOf(today())) throw new HttpError(400, 'Week cannot be after the current week');
    if (itemId !== null) {
      const { rowCount } = await pool.query(
        `SELECT 1 FROM items WHERE id = $1 AND category = 'reading'`,
        [itemId],
      );
      if (rowCount === 0) throw new HttpError(400, 'Item must be an existing reading item');
    }
    const { rows } = await pool.query<{ created: boolean }>(
      `INSERT INTO book_reports (week_start, item_id, book_title, body) VALUES ($1, $2, $3, $4)
       ON CONFLICT (user_id, week_start) DO UPDATE
         SET item_id = EXCLUDED.item_id, book_title = EXCLUDED.book_title, body = EXCLUDED.body,
             updated_at = now()
       RETURNING ${COLUMNS}, (xmax = 0) AS created`,
      [week, itemId, bookTitle, body],
    );
    const row = rows[0];
    if (!row) throw new Error('The upserted book report was not returned');
    const { created, ...report } = row;
    res.status(created ? 201 : 200).json(report);
  });

  router.delete('/:week', async (req, res) => {
    const week = reportWeek.parse(req.params.week);
    const { rowCount } = await pool.query('DELETE FROM book_reports WHERE week_start = $1', [week]);
    if (rowCount === 0) throw notFound();
    res.status(204).end();
  });

  return router;
}
