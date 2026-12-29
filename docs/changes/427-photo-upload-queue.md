# Upload photos added while another upload runs (#427)

Issue: [#427](https://github.com/sirloinbh/life-journal/issues/427), part of #424.

## Problem

The upload loop only knew the files it was started with. A photo added, or a failed one retried, while another upload ran stayed on "Waiting" for good and counted toward the ten-photo limit. A waiting photo that was removed was still uploaded.

## Changes

- `frontend/src/item-photos.tsx`: the queue is also held in a ref, and the loop takes the next waiting entry from it until none is left. Added and retried photos are picked up, removed ones are skipped. Still one upload at a time.

## Verification

- `item-photos.test.tsx`: 12 passed, 3 of them new: a photo added, removed, and retried during an upload.
- ESLint on the changed files: no findings. The full `npm run check` runs in CI, because the PC was short of memory.
- Not done: the browser check at 390x844 and 1440x900, for the same reason. The layout did not change.
