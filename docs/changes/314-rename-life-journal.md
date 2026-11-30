# #314 Rename the app to Life Journal in the files this repo owns

- Issue: [#314](https://github.com/sirloinbh/life-journal/issues/314)
- Branch: `chore/314-rename-life-journal`
- Related: project-standards#1293 (PR #1294, the central registry name)

## Changes — 2026-11-30

User decision (2026-11-30): the app is called "Life Journal"; the diary was removed in #274.

- `frontend/index.html` title and `appName` in `frontend/src/app.tsx`: "Life Journal".
- `backend/src/ai-tools.ts`: the header comment.
- Headings of `README.md`, `backend/README.md`, `frontend/README.md`, `database/README.md`, `AGENTS.project.md`.
- Headings of the three `life-journal-*` skills in `skills/`; the `.claude/skills/` copies were regenerated with `npm run skills:sync`.

Not changed here: managed files (`std-*` skills and copies, `AGENTS.md`, `deploy/*.service`, `manifest.webmanifest`, `offline.html`, `frontend/src/lib/apps.ts`). They get "Life Journal" from the central sync once project-standards#1294 is merged.

## Verification

See the PR.
