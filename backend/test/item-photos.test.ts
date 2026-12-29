import assert from 'node:assert/strict';
import { createServer, request } from 'node:http';
import { Readable } from 'node:stream';
import { test } from 'node:test';

import { createAuthMiddleware } from '@sirloinbh/auth-client';
import type { RequestHandler } from 'express';
import type { Pool } from 'pg';

import { createApp } from '../src/app.js';
import {
  deletePhotoObjects,
  MAX_PHOTO_BYTES,
  MAX_PHOTOS_PER_ITEM,
  MAX_THUMBNAIL_BYTES,
} from '../src/item-photos.js';
import { operations } from '../src/openapi.js';
import { createS3PhotoStorage, type PhotoStorage } from '../src/photo-storage.js';
import { assertErrorLines, captureErrors } from './helpers.js';
import { listenLocally } from './standard/api.js';
import { expectResponse } from './standard/response.js';

// A pool that knows one table, item_photos, and the items 1 and 2; and an S3 stand-in in memory.
function fakes(options: { failInsert?: boolean } = {}) {
  const items = new Set([1, 2]);
  const photos: {
    id: number;
    item_id: number;
    object_key: string;
    content_type: string;
    size_bytes: number;
  }[] = [];
  let nextId = 1;
  const query = (text: string, params: unknown[] = []) => {
    const sql = text.replace(/\s+/g, ' ').trim();
    // The last two name the signed-in user on the connection (user-scope.ts).
    if (/^(BEGIN|COMMIT|ROLLBACK|SELECT set_config.*|RESET app\.user_id)$/.test(sql))
      return Promise.resolve({ rows: [], rowCount: 0 });
    if (sql.startsWith('SELECT 1 FROM items')) {
      const found = items.has(Number(params[0]));
      return Promise.resolve({ rows: found ? [{}] : [], rowCount: found ? 1 : 0 });
    }
    if (sql.startsWith('SELECT count(*)')) {
      const count = photos.filter((p) => p.item_id === Number(params[0])).length;
      return Promise.resolve({ rows: [{ count }], rowCount: 1 });
    }
    if (sql.startsWith('INSERT INTO item_photos')) {
      if (options.failInsert) return Promise.reject(new Error('insert failed'));
      const row = {
        id: nextId++,
        item_id: Number(params[0]),
        object_key: String(params[1]),
        content_type: String(params[2]),
        size_bytes: Number(params[3]),
      };
      photos.push(row);
      return Promise.resolve({
        rows: [
          {
            id: row.id,
            contentType: row.content_type,
            sizeBytes: row.size_bytes,
            createdAt: '2026-11-29T00:00:00.000Z',
          },
        ],
        rowCount: 1,
      });
    }
    if (sql.startsWith('SELECT id, content_type')) {
      const rows = photos
        .filter((p) => p.item_id === Number(params[0]))
        .map((p) => ({
          id: p.id,
          contentType: p.content_type,
          sizeBytes: p.size_bytes,
          createdAt: '2026-11-29T00:00:00.000Z',
        }));
      return Promise.resolve({ rows, rowCount: rows.length });
    }
    if (sql.startsWith('SELECT object_key AS "objectKey"')) {
      const rows = photos
        .filter((p) => p.id === Number(params[0]) && p.item_id === Number(params[1]))
        .map((p) => ({ objectKey: p.object_key, contentType: p.content_type }));
      return Promise.resolve({ rows, rowCount: rows.length });
    }
    if (sql.startsWith('DELETE FROM item_photos')) {
      const index = photos.findIndex(
        (p) => p.id === Number(params[0]) && p.item_id === Number(params[1]),
      );
      const rows =
        index < 0 ? [] : photos.splice(index, 1).map((p) => ({ objectKey: p.object_key }));
      return Promise.resolve({ rows, rowCount: rows.length });
    }
    if (sql.startsWith('SELECT object_key AS key')) {
      const rows = photos
        .filter((p) => p.item_id === Number(params[0]))
        .map((p) => ({ key: p.object_key }));
      return Promise.resolve({ rows, rowCount: rows.length });
    }
    if (sql.startsWith('DELETE FROM items')) {
      const id = Number(params[0]);
      const had = items.delete(id);
      for (let i = photos.length - 1; i >= 0; i--)
        if (photos[i]?.item_id === id) photos.splice(i, 1);
      return Promise.resolve({ rows: [], rowCount: had ? 1 : 0 });
    }
    return Promise.reject(new Error(`Unexpected query: ${sql}`));
  };
  const client = { query, release: () => undefined };
  const pool = { query, connect: () => Promise.resolve(client) } as unknown as Pool;

  const objects = new Map<string, { body: Buffer; contentType: string }>();
  const storage: PhotoStorage = {
    put: (key, body, contentType) => {
      objects.set(key, { body, contentType });
      return Promise.resolve();
    },
    get: (key) => {
      const found = objects.get(key);
      return Promise.resolve(
        found ? { body: Readable.from([found.body]), size: found.body.length } : null,
      );
    },
    delete: (key) => {
      objects.delete(key);
      return Promise.resolve();
    },
  };
  return { pool, storage, photos, objects };
}

const JPEG = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from('jpeg data')]);
const PNG = Buffer.concat([
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
  Buffer.from('png data'),
]);
const WEBP = Buffer.concat([
  Buffer.from('RIFF'),
  Buffer.from([1, 0, 0, 0]),
  Buffer.from('WEBPVP8 '),
]);

type Answer = {
  status: number;
  body: Buffer;
  json: Record<string, unknown>;
  headers: Record<string, unknown>;
};

async function withServer(
  pool: Pool,
  storage: PhotoStorage | null,
  run: (
    call: (
      path: string,
      init?: {
        method?: string;
        type?: string | undefined;
        body?: Buffer;
        etag?: string;
        cookie?: string;
      },
    ) => Promise<Answer>,
  ) => Promise<void>,
  auth?: RequestHandler,
) {
  const server = createServer(createApp(pool, { photoStorage: storage, auth }));
  const port = await listenLocally(server);
  try {
    await run(
      (path, init = {}) =>
        new Promise<Answer>((resolve, reject) => {
          const req = request(
            {
              host: '127.0.0.1',
              port,
              path,
              method: init.method ?? 'GET',
              agent: false,
              headers: {
                ...(init.type ? { 'content-type': init.type } : {}),
                ...(init.etag ? { 'if-none-match': init.etag } : {}),
                ...(init.cookie ? { cookie: init.cookie } : {}),
              },
            },
            (res) => {
              const chunks: Buffer[] = [];
              res.on('data', (chunk: Buffer) => chunks.push(chunk));
              res.on('end', () => {
                const body = Buffer.concat(chunks);
                let json: Record<string, unknown> = {};
                if ((res.headers['content-type'] ?? '').includes('json') && body.length > 0) {
                  json = JSON.parse(body.toString('utf8')) as Record<string, unknown>;
                }
                resolve({ status: res.statusCode ?? 0, body, json, headers: res.headers });
              });
              res.on('error', reject);
            },
          );
          req.on('error', reject);
          req.end(init.body);
        }),
    );
  } finally {
    await new Promise<void>((resolve, reject) => server.close((e) => (e ? reject(e) : resolve())));
  }
}

test('a JPEG, a PNG and a WebP are stored under a random key and listed', async () => {
  const { pool, storage, objects } = fakes();
  await withServer(pool, storage, async (call) => {
    for (const [type, body, ext] of [
      ['image/jpeg', JPEG, 'jpg'],
      ['image/png', PNG, 'png'],
      ['image/webp', WEBP, 'webp'],
    ] as const) {
      const { status, json } = await call('/api/items/1/photos', { method: 'POST', type, body });
      assert.equal(status, 201);
      expectResponse(operations, 'POST /api/items/:id/photos', { status, data: json });
      assert.equal(json['contentType'], type);
      assert.equal(json['sizeBytes'], body.length);
      const key = [...objects.keys()].find((k) => k.endsWith(`.${ext}`));
      assert.match(String(key), new RegExp(`^photos/1/[0-9a-f-]{36}\\.${ext}$`));
      assert.deepEqual(objects.get(String(key))?.body, body);
    }
    const listed = await call('/api/items/1/photos');
    assert.equal(listed.status, 200);
    expectResponse(operations, 'GET /api/items/:id/photos', { status: 200, data: listed.json });
    assert.equal((listed.json['photos'] as unknown[]).length, 3);
    assert.equal(listed.json['enabled'], true);
  });
});

test('two uploads of the same file get two different keys', async () => {
  const { pool, storage, objects } = fakes();
  await withServer(pool, storage, async (call) => {
    await call('/api/items/1/photos', { method: 'POST', type: 'image/jpeg', body: JPEG });
    await call('/api/items/1/photos', { method: 'POST', type: 'image/jpeg', body: JPEG });
    assert.equal(new Set(objects.keys()).size, 2);
  });
});

for (const [name, type, body, error] of [
  ['a GIF', 'image/gif', Buffer.from('GIF89a'), 'Photos must be JPEG, PNG or WebP files'],
  ['an SVG', 'image/svg+xml', Buffer.from('<svg/>'), 'Photos must be JPEG, PNG or WebP files'],
  ['a PDF', 'application/pdf', Buffer.from('%PDF-1.7'), 'Photos must be JPEG, PNG or WebP files'],
  ['no type', undefined, JPEG, 'Photos must be JPEG, PNG or WebP files'],
  [
    'a script called a JPEG',
    'image/jpeg',
    Buffer.from('<script>alert(1)</script>'),
    'The file is not a valid JPEG, PNG or WebP image',
  ],
  ['a PNG sent as a JPEG', 'image/jpeg', PNG, 'The file is not a valid JPEG, PNG or WebP image'],
  ['an empty file', 'image/jpeg', Buffer.alloc(0), 'Choose a photo to upload'],
] as const) {
  test(`uploading ${name} is a 400 and stores nothing`, async () => {
    const { pool, storage, objects, photos } = fakes();
    await withServer(pool, storage, async (call) => {
      const { status, json } = await call('/api/items/1/photos', { method: 'POST', type, body });
      assert.equal(status, 400);
      assert.deepEqual(json, { error });
    });
    assert.equal(objects.size, 0);
    assert.equal(photos.length, 0);
  });
}

test('a file over the size limit is a 413 and stores nothing', async () => {
  const { pool, storage, objects } = fakes();
  const big = Buffer.concat([JPEG, Buffer.alloc(MAX_PHOTO_BYTES)]);
  await withServer(pool, storage, async (call) => {
    const { status } = await call('/api/items/1/photos', {
      method: 'POST',
      type: 'image/jpeg',
      body: big,
    });
    assert.equal(status, 413);
  });
  assert.equal(objects.size, 0);
});

test('an item takes at most ten photos', async () => {
  const { pool, storage, objects } = fakes();
  await withServer(pool, storage, async (call) => {
    for (let i = 0; i < MAX_PHOTOS_PER_ITEM; i++) {
      const { status } = await call('/api/items/1/photos', {
        method: 'POST',
        type: 'image/jpeg',
        body: JPEG,
      });
      assert.equal(status, 201);
    }
    const { status, json } = await call('/api/items/1/photos', {
      method: 'POST',
      type: 'image/jpeg',
      body: JPEG,
    });
    assert.equal(status, 400);
    assert.deepEqual(json, { error: 'An item can have 10 photos at most' });
    // The refused upload's object is removed again.
    assert.equal(objects.size, MAX_PHOTOS_PER_ITEM);
  });
});

test('a photo of an item that does not exist is a 404 and leaves no object', async () => {
  const { pool, storage, objects } = fakes();
  await withServer(pool, storage, async (call) => {
    const { status, json } = await call('/api/items/9/photos', {
      method: 'POST',
      type: 'image/jpeg',
      body: JPEG,
    });
    assert.equal(status, 404);
    assert.deepEqual(json, { error: 'Item not found' });
  });
  assert.equal(objects.size, 0);
});

test('a row that cannot be written removes the object it just stored', async () => {
  const { pool, storage, objects } = fakes({ failInsert: true });
  await withServer(pool, storage, async (call) => {
    const { status } = await call('/api/items/1/photos', {
      method: 'POST',
      type: 'image/jpeg',
      body: JPEG,
    });
    assert.equal(status, 500);
  });
  assert.equal(objects.size, 0);
});

test('a photo is read back with its type, and only through its own item', async () => {
  const { pool, storage } = fakes();
  await withServer(pool, storage, async (call) => {
    const created = await call('/api/items/1/photos', {
      method: 'POST',
      type: 'image/png',
      body: PNG,
    });
    const id = created.json['id'];
    const read = await call(`/api/items/1/photos/${String(id)}`);
    assert.equal(read.status, 200);
    assert.equal(read.headers['content-type'], 'image/png');
    assert.equal(read.headers['x-content-type-options'], 'nosniff');
    assert.match(String(read.headers['cache-control']), /^private/);
    assert.deepEqual(read.body, PNG);
    assert.equal((await call(`/api/items/2/photos/${String(id)}`)).status, 404);
    assert.equal((await call('/api/items/1/photos/99')).status, 404);
    assert.equal((await call('/api/items/1/photos/abc')).status, 400);
  });
});

const THUMBNAIL = Buffer.concat([JPEG, Buffer.from(' small')]);
type Call = Parameters<Parameters<typeof withServer>[2]>[0];
/** Adds a PNG to item 1, with a thumbnail when asked, and returns its address. */
async function addPhoto(call: Call, thumbnail?: Buffer) {
  const created = await call('/api/items/1/photos', {
    method: 'POST',
    type: 'image/png',
    body: PNG,
  });
  const path = `/api/items/1/photos/${String(created.json['id'])}`;
  if (thumbnail) {
    const put = await call(`${path}/thumbnail`, {
      method: 'PUT',
      type: 'image/jpeg',
      body: thumbnail,
    });
    assert.equal(put.status, 204);
  }
  return path;
}

test('the thumbnail is served for size=thumb, and the photo itself stays the original (#437)', async () => {
  const { pool, storage, objects } = fakes();
  await withServer(pool, storage, async (call) => {
    const path = await addPhoto(call, THUMBNAIL);
    assert.match(
      [...objects.keys()].join(' '),
      /^photos\/1\/(\S+)\.png photos\/1\/\1\.thumb\.jpg$/,
    );
    const small = await call(`${path}?size=thumb`);
    assert.equal(small.status, 200);
    assert.equal(small.headers['content-type'], 'image/jpeg');
    assert.equal(small.headers['content-length'], String(THUMBNAIL.length));
    assert.deepEqual(small.body, THUMBNAIL);
    const large = await call(path);
    assert.equal(large.headers['content-type'], 'image/png');
    assert.deepEqual(large.body, PNG);
    // A copy the browser still has is not sent again.
    const again = await call(`${path}?size=thumb`, { etag: String(small.headers['etag']) });
    assert.equal(again.status, 304);
    assert.equal(again.body.length, 0);
    assert.equal((await call(`${path}?size=huge`)).status, 400);
    assert.equal((await call(`${path}?width=1`)).status, 400);
  });
});

test('every view asks the server: an unchanged picture is a 304 without a storage read, and a 401 without a session (#439, #487)', async () => {
  const { pool, storage } = fakes();
  const reads: string[] = [];
  const { get } = storage;
  storage.get = (key) => {
    reads.push(key);
    return get(key);
  };
  // The real sign-in check with a stand-in for shared-auth.
  const auth = createAuthMiddleware({
    authUrl: 'http://shared-auth-api:3110',
    fetch: (_url, init) => {
      const cookie = (init?.['headers'] as Record<string, string> | undefined)?.['cookie'] ?? '';
      const user = { id: 'u1', email: 'me@example.com', name: 'Me', image: null };
      return Promise.resolve({
        ok: true,
        status: 200,
        json: () => Promise.resolve(cookie.includes('session_token=good') ? { user } : null),
      });
    },
  });
  const cookie = 'sirloinbh.session_token=good';
  await withServer(
    pool,
    storage,
    async (signedOut) => {
      const call: Call = (path, init) => signedOut(path, { ...init, cookie });
      const path = await addPhoto(call, THUMBNAIL);
      for (const address of [path, `${path}?size=thumb`]) {
        reads.length = 0;
        const first = await call(address);
        assert.equal(first.status, 200);
        assert.equal(first.headers['cache-control'], 'private, no-cache');
        assert.equal(reads.length, 1);
        const etag = String(first.headers['etag']);
        const again = await call(address, { etag });
        assert.equal(again.status, 304);
        assert.equal(again.body.length, 0);
        assert.equal(again.headers['etag'], etag);
        assert.equal(again.headers['cache-control'], 'private, no-cache');
        const refused = await signedOut(address, { etag });
        assert.equal(refused.status, 401);
        const ended = await signedOut(address, { etag, cookie: 'sirloinbh.session_token=old' });
        assert.equal(ended.status, 401);
        assert.equal(reads.length, 1);
        const other = await call(address, { etag: '"photos/1/other.png"' });
        assert.equal(other.status, 200);
        assert.deepEqual(other.body, first.body);
        // Another item's address does not answer for this photo, whatever the browser says it has.
        const foreign = address.replace('/items/1/', '/items/2/');
        assert.equal((await call(foreign, { etag })).status, 404);
      }
    },
    auth,
  );
});

test('an original shown for a missing thumbnail is a 304 too, and an error carries no ETag (#439)', async () => {
  const { pool, storage, objects } = fakes();
  await withServer(pool, storage, async (call) => {
    const path = await addPhoto(call);
    const address = `${path}?size=thumb`;
    const instead = await call(address);
    assert.equal(instead.headers['cache-control'], 'private, no-cache');
    const etag = String(instead.headers['etag']);
    assert.equal((await call(address, { etag })).status, 304);
    objects.clear();
    const missing = await call(path);
    assert.equal(missing.status, 404);
    assert.doesNotMatch(String(missing.headers['etag']), /photos/);
    storage.get = () => Promise.reject(new Error('storage down'));
    const failed = await call(path);
    assert.equal(failed.status, 500);
    assert.doesNotMatch(String(failed.headers['etag']), /photos/);
  });
});

test('a photo without a readable thumbnail shows the original (#437)', async () => {
  const { pool, storage } = fakes();
  await withServer(pool, storage, async (call) => {
    const path = await addPhoto(call);
    const small = await call(`${path}?size=thumb`);
    assert.equal(small.status, 200);
    assert.equal(small.headers['content-type'], 'image/png');
    assert.deepEqual(small.body, PNG);
    // S3 answers 403, not 404, for a missing key when the access key may not list the bucket.
    const { get } = storage;
    storage.get = (key) =>
      key.includes('.thumb.') ? Promise.reject(new Error('AccessDenied')) : get(key);
    assert.deepEqual((await call(`${path}?size=thumb`)).body, PNG);
  });
});

test('a thumbnail that is no JPEG, is too large or has no photo is refused and not stored (#437)', async () => {
  const { pool, storage, objects, photos } = fakes();
  await withServer(pool, storage, async (call) => {
    const path = await addPhoto(call);
    const put = (to: string, body: Buffer) =>
      call(`${to}/thumbnail`, { method: 'PUT', type: 'image/jpeg', body });
    assert.equal((await put(path, PNG)).status, 400);
    assert.equal((await put(path, Buffer.alloc(0))).status, 400);
    const large = Buffer.concat([JPEG, Buffer.alloc(MAX_THUMBNAIL_BYTES)]);
    assert.equal((await put(path, large)).status, 413);
    assert.equal((await put('/api/items/2/photos/1', THUMBNAIL)).status, 404);
    assert.equal(objects.size, 1);
    // The photo is deleted while its thumbnail is on the way to the bucket.
    const { put: store } = storage;
    storage.put = async (...stored) => {
      await store(...stored);
      photos.length = 0;
    };
    assert.equal((await put(path, THUMBNAIL)).status, 404);
    assert.equal(objects.size, 1);
  });
});

test('deleting a photo or its item removes the thumbnail too (#437)', async () => {
  const { pool, storage, objects } = fakes();
  await withServer(pool, storage, async (call) => {
    const path = await addPhoto(call, THUMBNAIL);
    await addPhoto(call, THUMBNAIL);
    assert.equal(objects.size, 4);
    assert.equal((await call(path, { method: 'DELETE' })).status, 204);
    assert.equal(objects.size, 2);
    assert.equal((await call('/api/items/1', { method: 'DELETE' })).status, 204);
    assert.equal(objects.size, 0);
  });
});

test('deleting a photo removes its row and its object', async () => {
  const { pool, storage, objects, photos } = fakes();
  await withServer(pool, storage, async (call) => {
    const created = await call('/api/items/1/photos', {
      method: 'POST',
      type: 'image/jpeg',
      body: JPEG,
    });
    const del = await call(`/api/items/1/photos/${String(created.json['id'])}`, {
      method: 'DELETE',
    });
    assert.equal(del.status, 204);
    assert.equal(photos.length, 0);
    assert.equal(objects.size, 0);
    assert.equal(
      (await call(`/api/items/1/photos/${String(created.json['id'])}`, { method: 'DELETE' }))
        .status,
      404,
    );
  });
});

test('deleting an item removes its photos from the bucket too', async () => {
  const { pool, storage, objects, photos } = fakes();
  await withServer(pool, storage, async (call) => {
    await call('/api/items/1/photos', { method: 'POST', type: 'image/jpeg', body: JPEG });
    await call('/api/items/1/photos', { method: 'POST', type: 'image/png', body: PNG });
    await call('/api/items/2/photos', { method: 'POST', type: 'image/png', body: PNG });
    assert.equal(objects.size, 3);
    const del = await call('/api/items/1', { method: 'DELETE' });
    assert.equal(del.status, 204);
    assert.equal(photos.length, 1);
    assert.deepEqual(
      [...objects.keys()].map((k) => k.split('/')[1]),
      ['2'],
    );
  });
});

test('a photo object that stays behind is an error line with its key (#448)', async (t) => {
  const { storage } = fakes();
  const errors = captureErrors();
  t.after(errors.restore);
  storage.delete = () => Promise.reject(new Error('AccessDenied'));
  await deletePhotoObjects(storage, ['photos/1/a.jpg']);
  await deletePhotoObjects(null, ['photos/1/a.jpg', 'photos/1/b.jpg']);
  assertErrorLines(errors.logged, [
    { event: 'photo_object_left', key: 'photos/1/a.jpg', message: 'AccessDenied' },
    { event: 'photo_object_left', key: 'photos/1/a.thumb.jpg', message: 'AccessDenied' },
    { event: 'photo_objects_left', reason: 'storage not set up', count: 2 },
  ]);
});

test('without a bucket the photo calls answer 503 and the list says photos are off', async () => {
  const { pool } = fakes();
  await withServer(pool, null, async (call) => {
    const upload = await call('/api/items/1/photos', {
      method: 'POST',
      type: 'image/jpeg',
      body: JPEG,
    });
    assert.equal(upload.status, 503);
    assert.deepEqual(upload.json, { error: 'Photo storage is not set up' });
    assert.equal((await call('/api/items/1/photos/1')).status, 503);
    assert.equal((await call('/api/items/1/photos/1', { method: 'DELETE' })).status, 503);
    const listed = await call('/api/items/1/photos');
    assert.equal(listed.status, 200);
    assert.deepEqual(listed.json, { photos: [], enabled: false });
  });
});

test('the S3 storage sends put, get and delete for one bucket and treats a missing key as not found', async () => {
  const sent: { name: string; input: Record<string, unknown> }[] = [];
  const stream = Readable.from([Buffer.from([1, 2, 3])]);
  const client = {
    send: (command: { constructor: { name: string }; input: Record<string, unknown> }) => {
      sent.push({ name: command.constructor.name, input: command.input });
      if (command.constructor.name === 'GetObjectCommand') {
        if (command.input['Key'] === 'photos/1/missing.jpg') {
          return Promise.reject(Object.assign(new Error('x'), { name: 'NoSuchKey' }));
        }
        return Promise.resolve({
          Body: stream,
          ContentLength: 3,
        });
      }
      return Promise.resolve({});
    },
  };
  const storage = createS3PhotoStorage('bucket-x', 'ap-northeast-2', client as never);
  await storage.put('photos/1/a.jpg', JPEG, 'image/jpeg');
  // The stream itself, not a copy in memory (#437).
  const stored = await storage.get('photos/1/a.jpg');
  assert.equal(stored?.body, stream);
  assert.equal(stored?.size, 3);
  assert.equal(await storage.get('photos/1/missing.jpg'), null);
  await storage.delete('photos/1/a.jpg');
  assert.deepEqual(
    sent.map(({ name, input }) => [name, input['Bucket'], input['Key']]),
    [
      ['PutObjectCommand', 'bucket-x', 'photos/1/a.jpg'],
      ['GetObjectCommand', 'bucket-x', 'photos/1/a.jpg'],
      ['GetObjectCommand', 'bucket-x', 'photos/1/missing.jpg'],
      ['DeleteObjectCommand', 'bucket-x', 'photos/1/a.jpg'],
    ],
  );
});
