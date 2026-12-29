// Photos of items (#29): /api/items/:id/photos. The upload is the raw image as the request body (like the Excel
// import); the file name is never used: the object key is random (photos/<item id>/<uuid>.<ext>), so a name
// cannot clash, be guessed, or escape the prefix. Only JPEG, PNG and WebP are accepted, checked by the bytes and
// not by the declared type alone. The pictures live in S3 (photo-storage.ts); the list is the item_photos table.
import { randomUUID } from 'node:crypto';
import { pipeline } from 'node:stream/promises';

import express, { type Router } from 'express';
import type { Pool } from 'pg';
import { z } from 'zod/v4';

import { logError } from './log.js';
import type { PhotoStorage } from './photo-storage.js';
import { withTransaction } from './standard/db.js';
import { checkUpload } from './standard/files.js';
import { HttpError, parseId } from './standard/http.js';
import { rawBody } from './validation.js';

export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_PHOTOS_PER_ITEM = 10;
export const MAX_THUMBNAIL_BYTES = 512 * 1024;

// The declared types accepted, each with the kind its bytes must be and the extension of the stored object.
const TYPES = {
  'image/jpeg': { kind: 'jpeg', ext: 'jpg' },
  'image/png': { kind: 'png', ext: 'png' },
  'image/webp': { kind: 'webp', ext: 'webp' },
} as const;

type PhotoType = keyof typeof TYPES;

export const photoQuery = z.strictObject(
  {
    size: z.literal('thumb', { error: 'Photo size must be thumb' }).optional(),
    // When the photo was added. The answer does not depend on it; it only makes the address unique (#439).
    v: z
      .string({ error: 'Photo version must be a number' })
      .regex(/^\d{1,16}$/, 'Photo version must be a number')
      .optional(),
  },
  { error: 'The photo request contains an unknown filter' },
);

const PHOTO_COLUMNS = `id, content_type AS "contentType", size_bytes AS "sizeBytes", created_at AS "createdAt"`;

/**
 * The small picture for the grid (#437) lies beside the original, under a key made from the original's key, so it needs no
 * column. The browser makes it at upload, always as a JPEG. A photo without one, such as an older photo, has no such object.
 */
const thumbnailKey = (key: string) => key.replace(/\.[a-z]+$/, '.thumb.jpg');

const itemNotFound = () => new HttpError(404, 'Item not found');
const photoNotFound = () => new HttpError(404, 'Photo not found');
const noStorage = () => new HttpError(503, 'Photo storage is not set up');

/** Removes the photos' objects, each with its thumbnail, without failing the caller: a leftover object is logged (and bucket versioning keeps it anyway). */
export async function deletePhotoObjects(storage: PhotoStorage | null, keys: string[]) {
  if (keys.length === 0) return;
  if (!storage) {
    logError('photo_objects_left', { reason: 'storage not set up', count: keys.length });
    return;
  }
  for (const key of keys.flatMap((photo) => [photo, thumbnailKey(photo)])) {
    try {
      await storage.delete(key);
    } catch (cause) {
      logError('photo_object_left', { key, message: String((cause as Error)?.message) });
    }
  }
}

/** Adds the photo routes to the items router (mounted at /api/items). */
export function addPhotoRoutes(router: Router, pool: Pool, storage: PhotoStorage | null) {
  router.get('/:id/photos', async (req, res) => {
    const id = parseId(req.params.id, 'item');
    const [item, photos] = await Promise.all([
      pool.query('SELECT 1 FROM items WHERE id = $1', [id]),
      pool.query(`SELECT ${PHOTO_COLUMNS} FROM item_photos WHERE item_id = $1 ORDER BY id`, [id]),
    ]);
    if (item.rowCount === 0) throw itemNotFound();
    res.json({ photos: photos.rows, enabled: storage !== null });
  });

  router.post(
    '/:id/photos',
    express.raw({ type: () => true, limit: MAX_PHOTO_BYTES }),
    async (req, res) => {
      const id = parseId(req.params.id, 'item');
      if (!storage) throw noStorage();
      const declared = String(req.headers['content-type'] ?? '')
        .split(';')[0]
        ?.trim()
        .toLowerCase();
      // The type to store is one of our own constants, never the header text itself.
      const contentType = (Object.keys(TYPES) as PhotoType[]).find((known) => known === declared);
      if (!contentType) throw new HttpError(400, 'Photos must be JPEG, PNG or WebP files');
      const type = TYPES[contentType];
      const body = rawBody(req);
      if (!body) throw new HttpError(400, 'Choose a photo to upload');
      // The bytes decide, not the header (#417, standard/files.ts).
      if (!checkUpload(body, { maxBytes: MAX_PHOTO_BYTES, allow: [type.kind] }).ok) {
        throw new HttpError(400, 'The file is not a valid JPEG, PNG or WebP image');
      }
      const key = `photos/${id}/${randomUUID()}.${type.ext}`;
      // The object goes first: a row never points at a missing object. If the row is refused, the object is removed.
      await storage.put(key, body, contentType);
      try {
        const created = await withTransaction(pool, async (client) => {
          const item = await client.query('SELECT 1 FROM items WHERE id = $1 FOR SHARE', [id]);
          if (item.rowCount === 0) throw itemNotFound();
          const { rows: counted } = await client.query<{ count: number }>(
            'SELECT count(*)::int AS count FROM item_photos WHERE item_id = $1',
            [id],
          );
          if ((counted[0]?.count ?? 0) >= MAX_PHOTOS_PER_ITEM) {
            throw new HttpError(400, `An item can have ${MAX_PHOTOS_PER_ITEM} photos at most`);
          }
          const { rows } = await client.query(
            `INSERT INTO item_photos (item_id, object_key, content_type, size_bytes) VALUES ($1, $2, $3, $4)
             RETURNING ${PHOTO_COLUMNS}`,
            [id, key, contentType, body.byteLength],
          );
          return rows[0];
        });
        res.status(201).json(created);
      } catch (cause) {
        await deletePhotoObjects(storage, [key]);
        throw cause;
      }
    },
  );

  const objectOf = async (id: number, photoId: number) => {
    const { rows } = await pool.query<{ objectKey: string; contentType: string }>(
      `SELECT object_key AS "objectKey", content_type AS "contentType" FROM item_photos
       WHERE id = $1 AND item_id = $2`,
      [photoId, id],
    );
    const photo = rows[0];
    if (!photo) throw photoNotFound();
    return photo;
  };

  // #437: the browser sends the small picture right after the photo. The photo is complete without it.
  router.put(
    '/:id/photos/:photoId/thumbnail',
    express.raw({ type: () => true, limit: MAX_THUMBNAIL_BYTES }),
    async (req, res) => {
      const id = parseId(req.params.id, 'item');
      const photoId = parseId(req.params.photoId, 'photo');
      if (!storage) throw noStorage();
      const body = rawBody(req);
      if (!body || !checkUpload(body, { maxBytes: MAX_THUMBNAIL_BYTES, allow: ['jpeg'] }).ok) {
        throw new HttpError(400, 'The thumbnail must be a JPEG image');
      }
      const key = thumbnailKey((await objectOf(id, photoId)).objectKey);
      await storage.put(key, body, 'image/jpeg');
      try {
        // The photo may have been deleted meanwhile: then nothing would ever remove this object.
        await objectOf(id, photoId);
      } catch (cause) {
        await storage.delete(key);
        throw cause;
      }
      res.status(204).end();
    },
  );

  router.get('/:id/photos/:photoId', async (req, res) => {
    const id = parseId(req.params.id, 'item');
    const photoId = parseId(req.params.photoId, 'photo');
    const { size, v } = photoQuery.parse(req.query);
    if (!storage) throw noStorage();
    const photo = await objectOf(id, photoId);
    // Private: only this signed-in user. A key never changes its picture, but a restore can give an old id to a new
    // photo, so only an address with the version is kept for good (#439).
    const forDay = 'private, max-age=86400';
    const forGood = v === undefined ? forDay : 'private, max-age=31536000, immutable';
    const headers = (key: string, cacheControl: string) => ({
      'Cache-Control': cacheControl,
      ETag: `"${key}"`,
    });
    /** Answers 304 when the browser still has this picture; else leaves no header, so no error answer is ever kept. */
    const answeredUnchanged = (key: string, cacheControl: string) => {
      res.set(headers(key, cacheControl));
      if (req.fresh) {
        res.status(304).end();
        return true;
      }
      res.removeHeader('Cache-Control');
      res.removeHeader('ETag');
      return false;
    };
    const small = size === 'thumb' ? thumbnailKey(photo.objectKey) : null;
    // The original in place of a thumbnail is kept for a day only, because the thumbnail may be readable later.
    const originalCache = small ? forDay : forGood;
    // Before the storage is read (#439).
    if (small && answeredUnchanged(small, forGood)) return;
    if (answeredUnchanged(photo.objectKey, originalCache)) return;
    // A thumbnail that cannot be read is no error, the original is shown instead. S3 may answer 403 for a missing key.
    const thumbnail = small ? await storage.get(small).catch(() => null) : null;
    const stored = thumbnail ?? (await storage.get(photo.objectKey));
    if (!stored) throw photoNotFound();
    res.set({
      'Content-Type': thumbnail ? 'image/jpeg' : photo.contentType,
      ...(stored.size === undefined ? {} : { 'Content-Length': String(stored.size) }),
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline',
      ...(small && thumbnail ? headers(small, forGood) : headers(photo.objectKey, originalCache)),
    });
    try {
      await pipeline(stored.body, res);
    } catch (cause) {
      // The browser went away before the end, for example when the dialog closed: nobody is left to answer.
      if ((cause as NodeJS.ErrnoException).code !== 'ERR_STREAM_PREMATURE_CLOSE') throw cause;
    }
  });

  router.delete('/:id/photos/:photoId', async (req, res) => {
    const id = parseId(req.params.id, 'item');
    const photoId = parseId(req.params.photoId, 'photo');
    if (!storage) throw noStorage();
    const { rows } = await pool.query<{ objectKey: string }>(
      `DELETE FROM item_photos WHERE id = $1 AND item_id = $2 RETURNING object_key AS "objectKey"`,
      [photoId, id],
    );
    const deleted = rows[0];
    if (!deleted) throw photoNotFound();
    await deletePhotoObjects(storage, [deleted.objectKey]);
    res.status(204).end();
  });
}
