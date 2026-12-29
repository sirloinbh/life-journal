# Say that a merge to main deploys to production (#447)

Issue: [#447](https://github.com/sirloinbh/life-journal/issues/447), part of #424.

## Problem

`AGENTS.project.md` and the implementation skill said that a merge does not deploy. `deploy/autodeploy.sh` deploys the newest commit of `main` every 2 minutes once its CI passed, so agents merged their own PRs under a wrong rule about production.

## Changes

- `AGENTS.project.md` and `skills/life-journal-implementation/SKILL.md` (with its `.claude/skills` copy): a merge deploys; what the server needs must be there before the merge; after it, the deployed commit and the health are checked with `/api/health`, which names the running commit.
- `docs/next-steps/README.md` and `docs/project-setup.md`: only manual deploys need a separate request.

## Verification

- `node scripts/claude-skills.mjs`: the copies match. `node .standards/check.mjs` and the Prettier check pass.
- `https://life-journal.daysofme.com/api/health` answered 200 with the deployed commit on 2026-12-29.
- No app tests: only instructions changed.
