import { Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod/v4';

import { isStorable } from './validation.js';

// #277: the top bar search over this app's records (project-standards docs/directory-rules.md, "Content search").
// `GET /api/search?q=` answers { results } with at most 20 records, newest first: items and essays. A record matches when every word of the query appears, ignoring case, in its text.

const MAX_RESULTS = 20;
const MAX_QUERY_LENGTH = 100;
const MAX_TITLE_LENGTH = 80;
const MAX_SNIPPET_LENGTH = 120;

const queryMessage = 'Search term must be 1 to 100 characters';
export const searchQuery = z.strictObject(
  {
    q: z
      .string({ error: queryMessage })
      .trim()
      .refine((value) => value.length >= 1 && value.length <= MAX_QUERY_LENGTH, queryMessage)
      .refine(isStorable, 'Search term contains a character that is not allowed'),
  },
  {
    error: (issue) =>
      issue.code === 'unrecognized_keys'
        ? 'The search request contains an unknown filter'
        : queryMessage,
  },
);

/** One ILIKE pattern per word; `\`, `%` and `_` in a word match literally. */
export const wordPatterns = (query: string) =>
  query
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => `%${word.replace(/[\\%_]/g, '\\$&')}%`);

const flat = (column: string) => `regexp_replace(${column}, '\\s+', ' ', 'g')`;

// Each branch: a sort time, a title, a path, a snippet and the text the words are looked up in. The text comes from
// the functions of migration 025, which have trigram indexes.
const BRANCHES = `
  SELECT created_at AS recorded, title, '/table?q=' AS path, id::text AS key,
         concat_ws(' · ', category, subtype, left(${flat("coalesce(review, '')")}, 100)) AS snippet,
         items_search_text(title, subtype, review, tags, companions, details) AS haystack
    FROM items
  UNION ALL
  SELECT updated_at, title, '/essays/' || id, id::text,
         left(${flat('body')}, ${MAX_SNIPPET_LENGTH}),
         essays_search_text(title, body, tags)
    FROM essays`;

/** One `haystack ILIKE $n` per word: a trigram index can answer that, but not `ILIKE ALL (array)` (#330). */
export const searchSql = (words: number) =>
  `SELECT title, path, snippet FROM (${BRANCHES}) AS records
    WHERE ${Array.from({ length: words }, (_, index) => `haystack ILIKE $${index + 1}`).join(' AND ')}
    ORDER BY recorded DESC, key DESC LIMIT ${MAX_RESULTS}`;

type Row = { title: string; path: string; snippet: string | null };

export function createSearchRouter(pool: Pool) {
  const router = Router();
  router.get('/', async (req, res) => {
    const { q } = searchQuery.parse(req.query);
    const patterns = wordPatterns(q);
    const { rows } = await pool.query<Row>(searchSql(patterns.length), patterns);
    res.json({
      results: rows.map((row) => ({
        title:
          row.title.length > MAX_TITLE_LENGTH
            ? `${row.title.slice(0, MAX_TITLE_LENGTH - 1)}…`
            : row.title,
        // Items have no screen of their own: the table opens filtered to the title.
        href: row.path === '/table?q=' ? `/table?q=${encodeURIComponent(row.title)}` : row.path,
        kind: 'content',
        ...(row.snippet ? { snippet: row.snippet } : {}),
      })),
    });
  });
  return router;
}
