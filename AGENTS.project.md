# Life Journal specific instructions

This file holds rules that apply only to life-journal. The shared instructions are in [AGENTS.md](AGENTS.md), which becomes a centrally managed file after the central standards (`sirloinbh/project-standards`) sync. If the two files differ, this file wins.

## Work procedure (in addition to the shared procedure)

- **After you open a PR, review it yourself 1 or 2 times (more only while blocking findings remain, per std-code-review section 8). Fix findings on the same branch in additional commits between rounds, and post each round as a PR comment. If there are no findings, go straight to the next step. File a new issue card for a big problem outside this PR's scope instead of growing the PR. After that, once all required CI checks on the final head pass, the agent (the main agent or a local worker) merges the PR without asking.** The detailed review steps follow section 5 of the implementation skill. With the project wrapper, run `pr merge <url> --merge --match-head-commit <confirmed head SHA>` (merge commit) and check that the linked issue (`Closes #N`) was closed. Merge consecutive PRs in order. After the earlier PR merges, merge `origin/main` into the next branch, resolve conflicts, re-run the related tests, push normally (no force), and merge after CI passes. Do not merge with a failing or running check, bypass branch protection (for example with `--admin`), approve your own PR as a substitute for review, commit or push directly to `main`, or force push.
- **A merge to `main` deploys to production.** `deploy/autodeploy.sh` on the server looks at `main` every 2 minutes and deploys its newest commit once every workflow run of that commit passed. Before the merge, everything the new version needs on the server must be in place (environment values, user steps); a missing one is an item for the user, so ask and do not merge. After the merge, check the deployed commit and the health as section 6 of the implementation skill says, and report a failure.
- **Merge guards (project-standards ADR-0016):** if the PR's "Check before merging" lists an item that needs the user's own decision, ask the user and do not merge. Merging is not applying: real production or AWS changes (for example `terraform apply` or a manual deploy action) still need the user's OK.

## Project skills

- [life-journal-implementation](skills/life-journal-implementation/SKILL.md), [life-journal-testing](skills/life-journal-testing/SKILL.md), [life-journal-foundation](skills/life-journal-foundation/SKILL.md): these contain this project's review and merge steps, so they are kept even after the shared skills (std-*) arrive.

## Service rules

- **Start page (user decision, epic #261, #273):** the app opens on the weekly book report (`/` goes to `/book-report/<this week's Sunday>`), and "Book report" is the first menu item. This replaces the day log as the start page of the shared menu rule (project-standards#1128). The Week and 12 weeks views read book reports, not diary entries. If a central screen check or UX audit objects, open an issue in `sirloinbh/project-standards` for an exception; do not edit the managed `.standards` files here.
- When another domain rule that applies only to this project comes up, write it here.
