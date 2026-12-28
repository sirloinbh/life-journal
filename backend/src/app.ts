import { meHandler } from '@sirloinbh/auth-client';
import express from 'express';
import type { Pool } from 'pg';

import { tools } from './ai-tools.js';
import { createBookReportsRouter } from './book-reports.js';
import { createCalendarRouter } from './calendar.js';
import { createEssaysRouter } from './essays.js';
import { createExportRouter } from './export.js';
import { createItemsRouter } from './items.js';
import { type PhotoStorage, photoStorageFromEnv } from './photo-storage.js';
import { createRestoreRouter, RESTORE_PATH } from './restore.js';
import { createSearchRouter } from './search.js';
import { registerFeedbackRoutes } from './standard/feedback.js';
import { appCommit } from './standard/health.js';
import { errorHandler, notFound, requestLog, serviceDate } from './standard/http.js';
import { registerLevelRoutes } from './standard/level.js';
import { registerMeSummary } from './standard/me-summary.js';
import { apiRateLimit } from './standard/rate-limit.js';
import { registerToolRoutes } from './standard/tools.js';
import { settingsHandlers } from './standard/user-settings.js';
import { createStatsRouter } from './stats.js';
import { createTermsRouter } from './terms.js';
import { type Access, scopedPool, toolsAsCaller, userScope } from './user-scope.js';

export function createApp(
  basePool: Pool,
  options: {
    today?: () => string;
    auth?: express.RequestHandler | undefined;
    // Who may use the API while the database does not keep users apart (#323); see user-scope.ts. Unset: everyone.
    access?: Access | undefined;
    /** shared-ai's public key (PEM); without it the AI tool routes are off (project-standards#711). */
    toolsPublicKey?: string | undefined;
    // The token shared-auth sends to read a user's summary (#1600). None: only the signed-in route exists.
    meSummaryToken?: string | undefined;
    /** #29: where item photos are kept. Default: the bucket in PHOTO_BUCKET; null or no bucket turns photos off (503). */
    photoStorage?: PhotoStorage | null;
  } = {},
) {
  // With the sign-in on, every request's queries run as the signed-in user (#323). Jobs started outside the app
  // and a local run without sign-in use the plain pool.
  const pool = options.auth ? scopedPool(basePool) : basePool;
  const today = options.today ?? (() => serviceDate());
  const app = express();
  app.disable('x-powered-by');
  // project-standards#658: a request ID and one JSON log line for every request, first so a 401 has them too.
  app.use(requestLog);
  apiRateLimit(app);
  // #209: a restore file can be far larger than 256 kB, so that route reads its own body, after the
  // sign-in check below; every other route keeps the small limit.
  const smallJson = express.json({ limit: '256kb' });
  app.use((req, res, next) => (req.path === RESTORE_PATH ? next() : smallJson(req, res, next)));
  // #111: the shared sign-in guards every /api route except /api/health, before any route registers.
  if (options.auth) {
    app.use('/api', options.auth);
    app.use('/api', userScope(options.access));
  }
  app.get('/api/me', meHandler);
  app.get('/api/health', async (_req, res) => {
    await pool.query('SELECT 1');
    res.json({ ok: true, service: 'life-journal', today: today(), commit: appCommit() });
  });
  const photoStorage =
    options.photoStorage === undefined ? photoStorageFromEnv() : options.photoStorage;
  app.use('/api/items', createItemsRouter(pool, today, photoStorage));
  app.use('/api/terms', createTermsRouter(pool));
  app.use('/api/export', createExportRouter(pool, today));
  app.use(RESTORE_PATH, createRestoreRouter(pool));
  app.use('/api/calendar', createCalendarRouter(pool, today));
  app.use('/api/stats', createStatsRouter(pool, today));
  app.use('/api/search', createSearchRouter(pool));
  app.use('/api/book-reports', createBookReportsRouter(pool, today));
  app.use('/api/essays', createEssaysRouter(pool, today));
  // #1327: per-user time zone, weight unit and currency; `saved: false` tells the first-run guide to show.
  const settings = settingsHandlers(pool);
  app.get('/api/settings', settings.get);
  app.put('/api/settings', settings.put);
  // #300: the Level menu (central module, project-standards#1268).
  registerLevelRoutes(app, pool);
  // #1600: what the account center shows for "my apps": counts and last activity of the user's records, no content.
  registerMeSummary(app, {
    app: 'life-journal',
    pool,
    tables: [
      ['items', 'updated_at'],
      ['learned_terms'],
      ['item_quotes', 'updated_at'],
      ['item_logs', 'updated_at'],
      ['essays', 'updated_at'],
      ['book_reports', 'updated_at'],
      ['item_photos', 'created_at'],
    ],
    serviceToken: options.meSummaryToken,
  });
  // AI tools for shared-ai on /internal/tools: outside /api, so nginx never forwards them and the signed
  // call token, not the session, is the check. The token must name its tool and carry a jti (#822).
  registerToolRoutes(app, {
    app: 'life-journal',
    // With the sign-in on, a tool call runs as the user its signed token names (#323).
    tools: options.auth ? toolsAsCaller(tools, options.access) : tools,
    pool,
    publicKey: options.toolsPublicKey,
    requireBinding: true,
  });
  // #1328 pilot: in-app feedback (POST and GET /api/feedback) and usage counts (POST /api/usage), behind the same sign-in.
  registerFeedbackRoutes(app, { db: pool });
  app.use('/api', notFound);
  app.use(errorHandler);
  return app;
}
