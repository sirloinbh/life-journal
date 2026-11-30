# #29 Photos on items, stored in S3

- Issue: [#29](https://github.com/sirloinbh/life-journal/issues/29)
- Branch: `feat/29-item-photos`
- Infrastructure: `sirloinbh/shared-aws-infrastructure#145` (PR #146), not applied yet.

## Purpose

Items (covers, posters, labels, trip photos) can carry photos. Storage is S3 (user decisions of 2026-10-31 and 2026-11-29), not a Docker volume.

## Changes

- Migration `024_item_photos.sql`: table `item_photos` (item, object key, type, size), safe to rerun, rows go with their item.
- `backend/src/photo-storage.ts`: a small `PhotoStorage` interface and its S3 implementation (`@aws-sdk/client-s3`). `PHOTO_BUCKET` and `AWS_REGION` choose the bucket; the SDK reads `AWS_ACCESS_KEY_ID` and `AWS_SECRET_ACCESS_KEY`. Without `PHOTO_BUCKET` photos are off: upload, read and delete answer 503 "Photo storage is not set up", the list answers `enabled: false`, and everything else works.
- `backend/src/item-photos.ts`: `GET/POST /api/items/:id/photos`, `GET/DELETE /api/items/:id/photos/:photoId`.
  - Upload is the raw image as the body (like the Excel import). Only `image/jpeg`, `image/png`, `image/webp`; the bytes must match the type (magic bytes). Up to 5 MB (413 above) and 10 photos per item.
  - The key is `photos/<item id>/<uuid>.<ext>`; the uploaded file name is never used.
  - The object is stored first, then the row; if the row is refused the object is removed. A photo is read through the API (not a public or signed URL), with `Cache-Control: private` and `nosniff`.
  - Deleting an item deletes its photo rows (cascade) and then its objects; a failed object delete is logged and the bucket's versioning keeps it for 30 days anyway.
- Export and restore: `item_photos` (the list, not the pictures) is in the JSON file; an older file without it restores with no photos. A restore never touches the bucket. `docs/export-format.md` and the Back up text say so.
- Frontend: a "Photos" button on each item card opens a dialog with thumbnails, a large view, upload (type and size checked first), and delete with confirmation.
- `compose.yaml` and `.env.example` pass `PHOTO_BUCKET`, `AWS_REGION`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`.
- `docs/openapi.json` regenerated.

## Package

`@aws-sdk/client-s3` 3.1164.0 (published 2026-11-06, 24 days before install), `npm install --ignore-scripts --save-exact @aws-sdk/client-s3@3.1164.0 -w backend`. License Apache-2.0 (on the allow list), as are its 24 added `@aws-sdk`, `@smithy` and `@aws-crypto` dependencies. `.standards/license-check.mjs` reports the same 21 packages outside the allow list as before (lightningcss builds and `sentry`), none new; `.standards/ioc-scan.mjs` found nothing; `.standards/blocked-packages.json` lists none of them; no new package has an install script (the three that do, esbuild x2 and fsevents, were already there). The presigner is not needed: photos go through the API.

## Limits and follow-up

- The host nginx in `frontend/nginx.conf` (a managed file) limits `/api/` bodies to 1 MB from the registry value `service.apiBodyMb`. Until the registry value is raised to 6 (a central change, `sirloinbh/project-standards`), a photo over 1 MB is refused by nginx with 413 and the screen shows "The photo is too large for the server".
- The feature needs the bucket and the key (infra PR above). Until then the Photos dialog says storage is not set up.
- Backups: the DB dump and the JSON export hold only the list. The pictures are protected by the bucket's versioning (30 days after a delete or overwrite); no extra copy. `scripts/backup.ps1` is unchanged.
- The browser check at 390x844 and 1440x900 is listed in the PR.

## Tests

- `backend/test/item-photos.test.ts` (fake pool and in-memory S3): the three types, random keys, wrong types and wrong bytes rejected, 5 MB limit, 10 per item, missing item, a refused row removes its object, read back with type and nosniff, delete, item delete removes the objects, 503 without a bucket, and the S3 commands.
- `export`/`restore` unit and integration tests cover `item_photos`; `frontend/src/item-photos.test.tsx` covers the dialog.

## Verification

Recorded in the PR.
