# #331 life-journal code compiles under the strictest tsconfig preset

The source and tests of both workspaces now compile with `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `noImplicitOverride`, `noFallthroughCasesInSwitch` and `noPropertyAccessFromIndexSignature` (checked with a temporary tsconfig that adds the five flags; 0 errors, apart from the managed `standard/feedback.ts`, which project-standards#1562 fixes and the next sync delivers).

- Index-signature properties use bracket access (`env['X']`, parsed JSON, route params).
- A possibly missing row or element is checked where the code already failed on it, with an error that says what is missing. No `!`, no `as` cast and no `@ts-ignore` in `src/`.
- Optional fields that may be passed as `undefined` say so (`auth?: X | undefined`); other optional props are left out with a spread when empty.
- Tests read an element through the small helpers `at` (frontend, `src/test/at.ts`) and `defined` (backend, `test/helpers.ts`), which fail the test when the value is missing.

The preset itself is turned on by `features.strictestTsconfig` in project-standards `registry/projects.json`; the sync then changes both `tsconfig.json` files. That flip follows this PR.
