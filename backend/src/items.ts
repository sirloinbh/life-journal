import { Router } from 'express';
import type { Pool } from 'pg';

import { addLogRoutes } from './item-logs.js';
import { addPhotoRoutes, deletePhotoObjects } from './item-photos.js';
import { addQuoteRoutes } from './item-quotes.js';
import { addExcelRoutes } from './items-excel.js';
import { itemPatch, parseItem } from './items-schema.js';
import {
  deleteItem,
  findItem,
  insertItem,
  listItemsPage,
  listUsedNames,
  patchItem,
} from './items-store.js';
import type { PhotoStorage } from './photo-storage.js';
import { HttpError, parseId } from './standard/http.js';

export function createItemsRouter(
  pool: Pool,
  today: () => string,
  photos: PhotoStorage | null = null,
) {
  const router = Router();
  // Before '/:id', so 'export.xlsx' is not read as an id.
  addExcelRoutes(router, pool, today);

  router.get('/', async (req, res) => {
    res.json(await listItemsPage(pool, req.query));
  });

  router.get('/names', async (_req, res) => {
    res.json(await listUsedNames(pool));
  });

  router.post('/', async (req, res) => {
    const item = parseItem(req.body, today());
    res.status(201).json(await insertItem(pool, item));
  });

  router.get('/:id', async (req, res) => {
    res.json(await findItem(pool, parseId(req.params.id, 'item')));
  });

  router.patch('/:id', async (req, res) => {
    const id = parseId(req.params.id, 'item');
    const patch = itemPatch.parse(req.body);
    if (Object.keys(patch).length === 0) throw new HttpError(400, 'Nothing to update');
    res.json(await patchItem(pool, id, patch, today()));
  });

  addQuoteRoutes(router, pool);
  addLogRoutes(router, pool, today);
  addPhotoRoutes(router, pool, photos);

  router.delete('/:id', async (req, res) => {
    const photoKeys = await deleteItem(pool, parseId(req.params.id, 'item'));
    await deletePhotoObjects(photos, photoKeys);
    res.status(204).end();
  });

  return router;
}
