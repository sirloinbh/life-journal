# Open another page at its top (#445)

Issue: [#445](https://github.com/sirloinbh/life-journal/issues/445), part of #424.

## Problem

Nothing reset the scroll position. After scrolling far down a list, a tap on another menu item opened the new page part-way down or at its end.

## Changes

- `frontend/src/scroll-to-top.tsx`: a small component inside the router. It scrolls to the top when another page opens.
- Back and Forward keep the place that the browser restores. An address with a hash, such as `#item-12`, still goes to its target.

## Choices

- The previous and next links of a week, month or year keep the position, because they stay on the same page. This is the choice of the coordinating agent for this card. It is not an owner decision.
- Another category of the bucket list or of the study terms opens at the top, because it shows another list.

## Verification

- `scroll-to-top.test.tsx`: which links scroll, which do not, and Back. `app.test.tsx` still passes.
- Browser check of the production build with fake data in Chrome at 390x844 and 1440x900: a menu link from a long list, Back, "Previous week" and an `#item-N` link.
- ESLint on the changed files and the frontend type check. The full `npm run check` runs in CI, because the PC was short of memory.
