# Central standards sync d680200: refresh the lockfile

The sync raised shared package versions in `package.json`, but the lockfile still pinned the old ones, so `npm ci` failed.

## Change

- `package-lock.json`: regenerated with `npm install --ignore-scripts --package-lock-only`.
- `backend/src/standard/feedback.ts`: a blank line between the import groups (project-standards#1696), with the manifest hash.

## Checks

- Local run: lockfile only. CI runs the full checks.
