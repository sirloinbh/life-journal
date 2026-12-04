# useAutosave hook for the essay editor (#329)

Part of the "Raise the engineering level" epic (project-standards#1329).

- `frontend/src/lib/use-autosave.ts`: `useAutosave({ value, saved, save, onError, onLeave, delay, equal })` returns `{ status, dirty, saving, flush }`. `status` is `saved`, `dirty`, `saving` or `failed`. It saves a few seconds after the last change, never starts a second save while one runs (text typed during a save stays unsaved and goes out in the next one), and hands unsent changes to `onLeave` when the component unmounts.
- `frontend/src/lib/use-autosave.test.tsx`: six tests with fake timers (no change, timer restart, typing during a save, failure, `flush`, leaving with and without unsent changes).
- `frontend/src/essays.tsx`: the editor uses the hook; the inline timer effect and its `eslint-disable react-hooks/exhaustive-deps` comment are gone.

Two small behavior differences, both on purpose: after a failed save the autosave waits for the next change instead of trying again every three seconds (the error notice stays on screen), and the unsent draft is sent when the editor closes, not each time the essay refetches.

Not done: the book report editor. `book-report.tsx` has no autosave today (it has no timer or save effect), so there is nothing to switch; the hook is ready for it.
