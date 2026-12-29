# Item cards: read, record, report failures, keep the focus (#441, #442, #446, #449)

Issues: [#441](https://github.com/sirloinbh/life-journal/issues/441), [#442](https://github.com/sirloinbh/life-journal/issues/442), [#446](https://github.com/sirloinbh/life-journal/issues/446), [#449](https://github.com/sirloinbh/life-journal/issues/449), part of #424. One pull request, because all four change the same item card and its dialogs.

## Changes

- **#441:** the title and the review preview of a card open the detail panel on its Info tab, where the whole review is shown read-only.
- **#442:** the add form has an "Already done" box. It shows the completed date (today), an overall rating and a review, and all of it goes out in the one request that adds the item. "Mark as done" takes the same optional rating and review. Unticking the box hides the fields but keeps what was typed until the form closes.
- **#446:** a failed "Mark as not done" and a failed "Learned" mark show a toast. The "Mark as not done" dialog stays open to try again, except when the item no longer exists.
- **#449:** after "Mark as not done" the focus goes to the card, or to the next card when the Done filter hides it. The large photo returns it to its thumbnail. After a photo is deleted it goes to the next photo, the one before, or the add button.

The shared parts are `frontend/src/bucket-list/done-fields.tsx`, `review-field.tsx` and `doneFields` in `items.ts`.

## Already there

The item delete already moved the focus and reported a failure as a toast (#440), so it did not change.

## Limits

- The rating per criterion is still set in the Rating dialog.
- A failed photo delete still shows in the notice at the top of the photo panel.

## Verification

- `bucket-list.test.tsx`, `item-photos.test.tsx` and `terms-study.test.tsx`: new tests for each issue. The tests of a failed term mark now look for the toast.
- Browser check of the production build with invented data in Chrome at 390x844 and 1440x900: no sideways scrolling; the review opens in one press; both forms send one request; the toast is on screen with the page scrolled 4,498 px (items) and 32,553 px (terms) down at 390x844; the focus after each action is as described above.
- The rest of `npm run check` runs in CI, because the PC was short of memory.
