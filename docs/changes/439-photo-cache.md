# Keep photos in the browser and answer 304 without reading storage (#439)

Issue: [#439](https://github.com/sirloinbh/life-journal/issues/439), part of #424.

> **Changed by [#487](487-photo-revalidate.md):** the one-year cache and the version in the address are gone. The ETag and the 304 stay.

## Problem

After a day the browser asked again for each photo, and the API fetched the picture (up to 5 MB) from S3 before it answered 304.

## Changes

- `backend/src/item-photos.ts`: the ETag, made from the object key, is compared before the storage is read. A match is a 304 with no storage call. The check that the photo belongs to the item still runs first.
- A photo address with a version (`v`) is sent with `private, max-age=31536000, immutable`.
- `frontend/src/item-photos-data.ts`: the screen adds the time the photo was added as `v`.

## Decisions

- The issue asked for `immutable` on every photo answer. A restore sets the photo id counter back (`backend/src/restore.ts`), so a new photo can get the address of an old one, and the browser would show the old picture for up to a year. The version keeps the addresses apart. An address without it keeps the one-day cache.
- The original shown in place of a missing thumbnail keeps the one-day cache, because the thumbnail may be readable later.
- An error answer never carries these headers.

## Limits

- A browser can keep its private copy of a deleted photo for up to a year instead of a day.

## Verification

- `backend/test/item-photos.test.ts`: a 304 makes no storage call, for the photo and the thumbnail; the cache lifetimes; errors are not cached.
- `frontend/src/item-photos.test.tsx`: the addresses carry the version.
- The rest of `npm run check` runs in CI, because the PC was short of memory.
