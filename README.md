# Life Journal

A personal service for recording experiences such as book and film reviews, a diary, and plays and concerts. There is one user (me); in production every API route sits behind the shared owner-only sign-in.

## What and why

I like to remember what I read, watched, drank and visited, and what I thought of it. Life Journal keeps one list of experiences in eight categories, each with its own fields and ratings, and lets me plan them as a bucket list first and mark them done later. A weekly book report, free-form essays and a set of study terms for wine, whisky, literature, film, opera and musicals sit beside it. It is a single-owner tool, so there is no sign-up and nothing is shown to anyone else.

## Screenshots

Screenshots arrive with the screenshot work in [project-standards#1304](https://github.com/sirloinbh/project-standards/issues/1304).

## Demo

The app runs at `life-journal.<root domain>` behind the shared owner-only sign-in, so there is no public demo. To try it, follow [Run](#run).

## Features

- **Bucket list and journal**: items in eight categories (reading, movies and TV, stage, drinks, travel, coffee, restaurants, shopping) with a wishlist or done status, planned and completed dates, cost, an overall rating and per-category sub-ratings, a review, tags, and companions.
- **Quotes, logs and photos**: quotes per item, tasting and visit logs for drinks and travel, and photos kept in a private S3 bucket.
- **Weekly book report** and **essays**.
- **Views**: a table, a month calendar, statistics, and a week and 12-week view.
- **Study terms**: a built-in glossary of wine, whisky, literature, film, opera and musical terms, with the ones I have learned marked.
- **Excel and backup**: the bucket list can be downloaded as an .xlsx, edited and imported again; every record exports as JSON and can be restored from it.
- **Read tools for shared-ai**: items and a daily summary can be asked about through the shared AI service.

## Architecture

```text
 React app (bucket list, calendar, statistics, study terms)
          |
          v
 Express 5 API ---> PostgreSQL
     |   |
     |   +--> shared-auth (owner-only sign-in)
     |   +--> shared-ai (read tools)
     +------> private S3 bucket (item photos)
```

- `frontend/`: React 19, Vite, TanStack Query and Tailwind, with the shared design system.
- `backend/`: Express 5 API with Zod validation. The category rules live in one contract used by the API and the screens.
- `database/`: plain SQL migrations.
- Sign-in comes from [shared-auth](https://github.com/sirloinbh/shared-auth); the AWS infrastructure lives in [shared-aws-infrastructure](https://github.com/sirloinbh/shared-aws-infrastructure).

## Technical highlights

- **Categories as data.** Each category declares its subtypes, detail fields and rating criteria in one contract, so adding a field changes one place and validation follows on both sides.
- **Documented formats.** The JSON backup and the Excel file are specified in [docs/export-format.md](docs/export-format.md) and [docs/excel-format.md](docs/excel-format.md), and restore reads back exactly what export writes.
- **Photos behind an interface.** The API talks to the bucket through a small storage interface, so tests use an in-memory copy and never reach AWS; without a bucket configured, photo calls answer 503.

## Run

### On your PC

Needs Docker, the Node.js version in [CONTRIBUTING.md](CONTRIBUTING.md), and a GitHub token that can read the private `@sirloinbh` packages, in the environment variable `NODE_AUTH_TOKEN`.

```powershell
Copy-Item .env.example .env   # change the password in both POSTGRES_PASSWORD and DATABASE_URL
npm ci
docker compose up -d db       # only the database
npm run db:migrate            # a new volume has no tables
npm run dev                   # API and web
```

Open http://localhost:5204 . `AUTH_DISABLED=1` in `.env` runs the API without sign-in, on 127.0.0.1 only. Data is stored in the `life-journal-data` volume; `docker compose down -v` deletes it. Photos need `PHOTO_BUCKET` in `.env` and are unavailable without it. The command table, ports and the repo layout are in [CONTRIBUTING.md](CONTRIBUTING.md).

### All containers, as on the server

`docker compose up --build -d` also builds and starts the API and web containers. They always use the shared sign-in, so they need more:

- the Docker networks `shared-auth` and `shared-ai` (`docker network create <name>` when missing);
- a running [shared-auth](https://github.com/sirloinbh/shared-auth);
- `OWNER_USER_ID` in `.env`: the API does not start without it, because the default database role skips row-level security;
- `NODE_AUTH_TOKEN` in the environment, for the image build;
- the migrations: start `db` and run `npm run db:migrate` first.

The web container listens on http://localhost:8104 . The sign-in works only under the root domain, so on `localhost` the screens open but the API answers 401.
