# Keep a link shared in the text field and allow 200-character titles (#433)

Issue: [#433](https://github.com/sirloinbh/life-journal/issues/433), part of #424.

## Problem

Android sometimes puts the link of a share inside its text and leaves the url empty. The share page read the text only as a title, so the address was lost. It also cut the title at 50 characters, the limit of tags, although a title may have 200.

## Changes

- `shared/contract.ts`: new `MAX_ITEM_TITLE_LENGTH` (200), used by the title rule of the server and by the share page.
- `frontend/src/share-page.tsx`: without a shared url, the first http(s) address in the text fills the Link field. Punctuation after the address is left out. Without a shared title, the text without the address is the title, and the address only when nothing else was shared.

## Verification

- `share-page.test.tsx`: seven new cases, such as a title plus a link in the text, only a link, a link in both fields, and titles of 90 and 250 characters.
- Browser check of the production build with fake data in Chrome at 390x844 and 1440x900: a 90-character title and the link from the text.
- ESLint on the changed files, the type check of both workspaces, and `npm run contract:check`. The full `npm run check` runs in CI, because the PC was short of memory.
