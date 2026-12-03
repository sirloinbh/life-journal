# Use the kit Markdown and delete the local copy (#341)

Part of sirloinbh/project-standards#1177 (second survey, sirloinbh/design-system#67).

- `essays.tsx` shows the preview with the kit `Markdown` (`components/markdown/markdown`).
- `frontend/src/markdown.tsx` and its test are deleted; the kit component has its own tests.
- The kit supports more syntax than the local one: `)` numbered lists, `+` bullets, rules, `__bold__` and `_soft_`. Headings go up to `####`.
- Left for later: `ScoreField`, whose local version is an uncontrolled form select with half-point steps.
