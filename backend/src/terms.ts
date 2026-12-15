import { Router } from 'express';
import type { Pool } from 'pg';

import { HttpError } from './standard/http.js';
import { TERM_IDS } from './term-ids.js';

const termIds = new Set(TERM_IDS);

function knownTermId(id: string) {
  if (!termIds.has(id)) throw new HttpError(404, 'Term not found');
  return id;
}

export function createTermsRouter(pool: Pool) {
  const router = Router();

  router.get('/', async (_req, res) => {
    const { rows } = await pool.query<{ term_id: string }>('SELECT term_id FROM learned_terms');
    // Only the ids: the terms are static and the screen loads them as a cacheable chunk (#327).
    // An id this build does not know (a removed term) is left out.
    res.json({ learned: rows.map(({ term_id }) => term_id).filter((id) => termIds.has(id)) });
  });

  router.put('/:termId/learned', async (req, res) => {
    await pool.query(
      'INSERT INTO learned_terms (term_id) VALUES ($1) ON CONFLICT (user_id, term_id) DO NOTHING',
      [knownTermId(req.params.termId)],
    );
    res.status(204).end();
  });

  router.delete('/:termId/learned', async (req, res) => {
    await pool.query('DELETE FROM learned_terms WHERE term_id = $1', [
      knownTermId(req.params.termId),
    ]);
    res.status(204).end();
  });

  return router;
}
