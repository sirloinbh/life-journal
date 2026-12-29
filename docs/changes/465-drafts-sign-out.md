# Remove unsent essay and report text from the browser on sign-out (#465)

Issue: [#465](https://github.com/sirloinbh/life-journal/issues/465).

## Problem

Since #430 and #431, essay and book report text that was not saved stays in the browser's `localStorage`. A sign-out left it there, so the next person on the same browser profile could see it.

## Changes

- `frontend/src/lib/local-draft.ts`: the kept text names its user. When another user signs in, the text is removed before any editor opens, also when the earlier session ended without the sign-out button. A page that is still open for the earlier user neither reads nor adds text after that.
- `frontend/src/account-drafts.tsx`:
  - `DraftGate` asks `/api/me` who is signed in before the app shows.
  - "Sign out" asks "Sign out and remove unsaved text?" when there is unsent text. "Stay signed in" keeps it. Without unsent text the sign-out asks nothing.
  - After the sign-out an open editor cannot store its text again, and the browser's own "leave this page?" question does not follow the one already answered.
- `frontend/src/app.tsx`: uses both.

## Choices

- Asking first, and removing only after the answer, is the choice of the coordinating agent for this card. It is not an owner decision.
- `sign-in.tsx` is centrally managed and does not give out its user or a step before the sign-out. So this app has its own copy of the small account menu wrapper and asks `/api/me` a second time at the start.
- Text stored before this change names no user. It stays for the next user who signs in, because only the owner can open the app today.

## Verification

- `account-drafts.test.tsx` (new, 5 passed): staying keeps the text; a confirmed sign-out leaves none, also when the open editor changes once more; no question without unsent text; the same user gets the text back and another user never does; a page left open for the earlier user adds nothing.
- `essays.test.tsx`, `book-report.test.tsx`, `restore.test.tsx`: 41 passed.
- Browser check of the production build with fake data in Chrome at 390x844 and 1440x900: the question, the focus after staying, the sign-out without a second question, and no text left.
- ESLint on the changed files and the frontend type check. The full `npm run check` runs in CI, because the PC was short of memory.

## Limits

- The server has no version check when two devices save the same text at the same time. That is outside this card.
