# #264 Split the study terms data into one file per domain

- Issue: [#264](https://github.com/sirloinbh/life-journal/issues/264)
- Branch: `chore/264-split-terms-data`

## Purpose

`backend/src/terms-data.ts` held all 300 terms in one 2,362-line file. Adding 600 more terms would make every content PR conflict, so each domain now has its own file.

## Changes

- `backend/src/terms-data/{wine,whisky,literature,movie,opera,musical}.ts`: the terms of each domain, moved unchanged (same ids, same order).
- `backend/src/terms-data/types.ts`: `TERM_DOMAINS`, `DomainKey` and `StudyTerm`, so the domain files do not import the index.
- `backend/src/terms-data.ts`: the same module path as before; it re-exports `TERM_DOMAINS` and `StudyTerm` and builds `TERMS` from the six files in `TERM_DOMAINS` order.
- `backend/test/terms.test.ts`: a new test checks that each file holds only its own domain and that `TERMS` lists the files in `TERM_DOMAINS` order (id uniqueness was already tested).
- `docs/export-format.md`: points to the new data location.
- `backend/test/term-ids.txt` is unchanged. No migration. No API or screen change.

## Verification

- `npm run check` and `npm run knip` pass (format, lint, contract, typecheck, tests, skills, migrations, build). `backend/test/term-ids.txt` is unchanged and its test passes; `TERMS` has the same 300 ids in the same order.
