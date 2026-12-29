# Ask the server for every view of a photo (#487)

Issue: [#487](https://github.com/sirloinbh/life-journal/issues/487), part of #424. It corrects [#439](439-photo-cache.md).

## Problem

#439 let the browser keep the photos of a private diary for a year without asking. They could still be opened after a sign-out. #465 removed private text on sign-out for the same reason.

## Changes

- `backend/src/item-photos.ts`: photos and thumbnails are sent with `private, no-cache`. The browser may keep the picture but asks before each view. An unchanged picture is a 304 without a storage read; without a session the answer is 401.
- The version in the photo address (`v`) is gone. It only kept the one-year copies apart.
- `frontend/src/item-photos.tsx`: a failed photo delete shows beside its photo instead of above the grid.

`no-cache` in place of the one-year cache is the choice of the coordinating agent, not an owner decision.

## Limits

- `no-cache` still lets the browser store the picture on its disk; it only stops the browser from showing it without asking.
- Copies stored under the headers of #439, live for a short time on 2026-12-30, stay in that browser under their old address until its cache is cleared. The app no longer uses those addresses. Copies from before #439 end after a day.
- A page opened before this deploy shows no photos until it is loaded again, because the server no longer accepts `v`.

## Verification

- `backend/test/item-photos.test.ts`: with the real sign-in check, a matching If-None-Match gives 304 without a storage read with a session, and 401 without one or with an ended one, for the photo and the thumbnail.
- `frontend/src/item-photos.test.tsx`: the failed delete shows beside its photo, the focus returns, and the next try clears it.
- Browser check of the production build with invented data and a stand-in API that sends the same headers, in Chrome at 390x844 and 1440x900: the second view of six photos gave six 304s; after the session ended all gave 401 and no picture showed, also when its address was opened directly; the message of a failed delete was on screen and the focus was back on its button.
- The rest of `npm run check` runs in CI, because the PC was short of memory.
