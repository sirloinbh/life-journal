# #1328 Feedback pilot in life-journal

life-journal is the pilot app for in-app feedback (project-standards#1328, `features.feedback`).

- `database/migrations/026_feedback.sql`: the `feedback` and `usage_counts` tables (the managed `FEEDBACK_SQL`).
- `backend/src/app.ts` registers `registerFeedbackRoutes` under the signed-in `/api`: `POST /api/feedback`, `GET /api/feedback` (the owner's list), `POST /api/usage`. The three operations are in `backend/src/openapi.ts` and `docs/openapi.json`.
- The Settings page shows the kit `FeedbackButton` (design-system 1.7.0) with `sendFeedback` as `onSend`. The path stored is the page path without query, numbers as `:id`.
- `knip.json` no longer ignores the two feedback files, which are used now.

Not done: `trackAction` calls for key actions (add one when a count is wanted); daily active users (needs multi-user sign-in, #1320). Run `npm run db:migrate` on deploy as usual.
