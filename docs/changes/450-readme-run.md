# Make the README Run steps start the app (#450)

Issue: [#450](https://github.com/sirloinbh/life-journal/issues/450), part of #424.

## Problem

The README said that `docker compose up --build -d` after copying `.env.example` starts the app. It does not: two networks are external, the API needs `OWNER_USER_ID`, a new volume has no tables, and the image build needs a package token.

## Changes

- `README.md`: a local path with only the database in Docker, the migrations and `npm run dev`; and the list of what the full compose run needs. It also says that the full run cannot sign in on `localhost` (`frontend/src/auth-origin.ts`).
- `.env.example`: `OWNER_USER_ID` with a comment, empty. The deploy reads only keys tagged with an SSM path from this file, so the server does not change.

## Verification

- Each step and prerequisite was read against `compose.yaml`, `backend/src/server.ts`, `backend/src/user-scope.ts`, `backend/package.json`, `.npmrc` and `database/README.md`.
- The steps were not run: the PC was short of memory for a database and dev servers.
- No app test: only documentation and an example value changed.
