# #271 Remove the quiz mode from the Study terms page

- Issue: [#271](https://github.com/sirloinbh/life-journal/issues/271)
- Branch: `chore/271-remove-terms-quiz`

## Purpose

The user asked to remove the quiz added in #218. The Study terms page now shows only the term list per domain.

## Changes

- Deleted `frontend/src/terms-study-quiz.tsx`, `frontend/src/terms-study-pick.ts` and `frontend/src/terms-study-pick.test.ts`.
- `frontend/src/terms-study.tsx`: removed the `Mode` type, the List/Quiz switch and the quiz branch. The domain tabs, search, progress line and learned marks are unchanged.
- `frontend/src/terms-study.test.tsx`: removed the quiz tests (everything after the #147 card test).
- Frontend only: the quiz stored nothing, so there is no data or API change and no migration. `docs/changes/218-terms-quiz.md` stays as history.

## Verification

- `npm run check` and `npm run knip` pass; a search for `quiz` in `frontend/src` finds nothing.
