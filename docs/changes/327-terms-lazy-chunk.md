# #327 Serve the study terms as a cached frontend chunk

## Why

GET /api/terms sent all 300 terms (about 210 KB of text) merged with the learned flag on every visit, with no cache header, although the data never changes at runtime. It also kept study data in the API answer path.

## Changes

| File                                                              | Change                                                                                                                            |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `shared/terms/*.ts` (moved from `backend/src/terms-data*`)        | The term data and `StudyTerm`/`TERM_DOMAINS`, one file per domain, unchanged; `index.ts` still builds `TERMS` (used by the tests) |
| `backend/src/term-ids.ts` (replaces `backend/test/term-ids.txt`)  | Every term id: the 404 check on PUT/DELETE uses it, and it pins the ids (never renamed or removed)                                |
| `backend/src/terms.ts`, `backend/src/openapi.ts`                  | GET /api/terms answers `{ learned: string[] }`                                                                                    |
| `frontend/src/term-data.ts` (new)                                 | `loadDomainTerms(key)`: one lazy `import()` per domain; `TERM_DOMAINS` is eager (it is a few lines)                               |
| `frontend/src/terms-study.tsx`                                    | Merges the learned ids with the chunk of the open domain, which loads when its tab opens and is kept for the visit                |
| `backend/test/terms.test.ts`, `frontend/src/terms-study.test.tsx` | The tests follow; new tests for the answer shape and the lazy chunk                                                               |
| `docs/openapi.json`, `docs/export-format.md`                      | The new answer and the new paths                                                                                                  |

## Notes

- The ids list is the one place a new term id is added besides its domain file; `terms.test.ts` fails when the two differ.
- A 404 on a mark now means the server does not know a term this build shows (a newer or older deploy); the message names the term and the learned ids are read again.
- The built frontend gets one chunk per domain with a content hash, so the browser caches it across visits.

## Verification

See the PR.
