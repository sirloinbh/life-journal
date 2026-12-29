// The API's operation table. The document is built by the managed standard/openapi.ts from Zod schemas
// (z.toJSONSchema). `npm run openapi -w backend` writes docs/openapi.json; a test fails when it is out of date or
// when the table and the registered routes differ.
import { z } from 'zod/v4';

import { reportInput, reportListQuery, reportWeek } from './book-reports.js';
import { calendarQuery } from './calendar.js';
import { essayInput, essayListQuery, essayPatch } from './essays.js';
import { logFields, logPatch } from './item-logs.js';
import { photoQuery } from './item-photos.js';
import { quoteFields, quotePatch } from './item-quotes.js';
import { itemFields, itemPatch, listQuery } from './items-schema.js';
import { exportFile } from './restore.js';
import { searchQuery } from './search.js';
import { CATEGORIES, MAX_MESSAGE } from './standard/feedback.js';
import { levelOperations } from './standard/level.js';
import { buildOpenApi, type Operation } from './standard/openapi.js';
import { statsQuery } from './stats.js';

const feedbackInput = z.object({
  category: z.enum(CATEGORIES),
  message: z.string().min(1).max(MAX_MESSAGE),
  path: z.string().startsWith('/').max(100),
});
const usageInput = z.object({ action: z.string().regex(/^[a-z0-9][a-z0-9-]{0,39}$/) });

// Every registered route must appear here exactly once (checked in test/openapi.test.ts).
export const operations: Record<string, Operation> = {
  'GET /api/me': { summary: 'Get the signed-in user', status: [200, 401, 503] },
  'GET /api/me/summary': {
    summary: 'Count the signed-in user’s records for the account center',
    status: [200, 401, 503],
  },
  'GET /api/settings': {
    summary:
      "Read the signed-in user's time zone, weight unit and currency (saved: false until they save)",
    status: [200],
  },
  'PUT /api/settings': {
    summary: "Save the signed-in user's time zone, weight unit and currency",
    status: [200, 400],
  },
  'GET /api/health': {
    summary: 'Check that the server and database respond',
    status: [200, 500],
    public: true,
  },
  'POST /api/feedback': {
    summary:
      'Send in-app feedback (category bug, idea or other; message 1 to 2000 characters; the page path without query); answers { id }; at most 20 an hour',
    body: ['FeedbackInput', feedbackInput],
    status: [201, 400, 401, 413, 429, 500, 503],
  },
  'GET /api/feedback': {
    summary: "List the owner's newest 100 feedback messages; answers { feedback }",
    status: [200, 401, 500, 503],
  },
  'POST /api/usage': {
    summary:
      'Count one use of a key action for today (lower-case letters, digits and hyphens, at most 40); no user, session or page is stored',
    body: ['UsageInput', usageInput],
    status: [204, 400, 401, 413, 500, 503],
  },
  'GET /api/items': {
    summary:
      'List one page of items, filtered and sorted (the start date must not be after the end date; limit 1-500, default 100; offset); answers { items, nextOffset, total }',
    query: listQuery,
    status: [200, 400, 401, 500, 503],
  },
  'POST /api/items': {
    summary:
      'Create an item (category rules, subtype, dates, rating and review depend on category and status)',
    body: ['ItemInput', itemFields],
    status: [201, 400, 401, 413, 500, 503],
  },
  'GET /api/items/names': {
    summary:
      'List the tags and companions already used, the most used first (names that differ only in letter case count as one); answers { tags, companions }',
    status: [200, 401, 500, 503],
  },
  'GET /api/items/export.xlsx': {
    summary:
      'Download every item as an Excel file, one sheet per category plus a Notes sheet (docs/excel-format.md)',
    status: [200, 401, 500, 503],
    produces: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  'GET /api/items/template.xlsx': {
    summary:
      'Download an empty Excel template: header rows, one example row per category, drop-down lists, and a Notes sheet (docs/excel-format.md)',
    status: [200, 401, 500, 503],
    produces: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  },
  'POST /api/items/import': {
    summary:
      'Import an Excel file sent as the raw request body (up to 5 MB). Every row is checked with the item rules first and the new rows are added in one transaction; a row with the same category and title as an existing item or an earlier row is skipped. Answers { added, skipped, byCategory }, or a 400 { error, errors: [{ sheet, row, message }] } and nothing is added',
    status: [200, 400, 401, 413, 500, 503],
  },
  'GET /api/items/:id': { summary: 'Get one item', status: [200, 400, 401, 404, 500, 503] },
  'PATCH /api/items/:id': {
    summary: 'Update some fields of an item; the merged item must still follow the category rules',
    body: ['ItemPatch', itemPatch],
    status: [200, 400, 401, 404, 413, 500, 503],
  },
  'DELETE /api/items/:id': {
    summary: 'Delete an item, with its quotes, logs and photos',
    status: [204, 400, 401, 404, 500, 503],
  },
  'GET /api/items/:id/quotes': {
    summary:
      'List the quotes of an item in page order (quotes without a page last); answers { quotes }',
    status: [200, 400, 401, 404, 500, 503],
  },
  'POST /api/items/:id/quotes': {
    summary: 'Add a quote to a reading item (text up to 1,000 characters, optional page and note)',
    body: ['QuoteInput', quoteFields],
    status: [201, 400, 401, 404, 413, 500, 503],
  },
  'PATCH /api/items/:id/quotes/:quoteId': {
    summary: 'Update some fields of a quote',
    body: ['QuotePatch', quotePatch],
    status: [200, 400, 401, 404, 413, 500, 503],
  },
  'DELETE /api/items/:id/quotes/:quoteId': {
    summary: 'Delete a quote',
    status: [204, 400, 401, 404, 500, 503],
  },
  'GET /api/items/:id/logs': {
    summary: 'List the tastings and visits of an item, newest first; answers { logs }',
    status: [200, 400, 401, 404, 500, 503],
  },
  'POST /api/items/:id/logs': {
    summary:
      'Add a tasting or visit to a drink or travel item (a date up to today, optional rating, note, and cost)',
    body: ['LogInput', logFields],
    status: [201, 400, 401, 404, 413, 500, 503],
  },
  'PATCH /api/items/:id/logs/:logId': {
    summary: 'Update some fields of a tasting or visit',
    body: ['LogPatch', logPatch],
    status: [200, 400, 401, 404, 413, 500, 503],
  },
  'DELETE /api/items/:id/logs/:logId': {
    summary: 'Delete a tasting or visit',
    status: [204, 400, 401, 404, 500, 503],
  },
  'GET /api/terms': {
    summary:
      'List the ids of the terms marked as learned (the terms themselves are a frontend chunk)',
    status: [200, 401, 500, 503],
  },
  'PUT /api/terms/:termId/learned': {
    summary: 'Mark a term as learned',
    status: [204, 401, 404, 500, 503],
  },
  'DELETE /api/terms/:termId/learned': {
    summary: 'Mark a term as not learned',
    status: [204, 401, 404, 500, 503],
  },
  'GET /api/essays': {
    summary:
      'List essays, newest written date first, without their text (q searches title and text; tag; status draft or done; limit 1-100, default 20; offset); answers { essays, nextOffset, total }',
    query: essayListQuery,
    status: [200, 400, 401, 500, 503],
  },
  'GET /api/essays/tags': {
    summary: 'List the tags already used on essays, the most used first; answers { tags }',
    status: [200, 401, 500, 503],
  },
  'GET /api/essays/:id': {
    summary: 'Get one essay with its text',
    status: [200, 400, 401, 404, 500, 503],
  },
  'POST /api/essays': {
    summary:
      'Create an essay (title up to 200 characters, blank becomes Untitled; Markdown text up to 50,000 characters; written date, default today; status, default draft; tags)',
    body: ['EssayInput', essayInput],
    status: [201, 400, 401, 413, 500, 503],
  },
  'PATCH /api/essays/:id': {
    summary: 'Update some fields of an essay',
    body: ['EssayPatch', essayPatch],
    status: [200, 400, 401, 404, 413, 500, 503],
  },
  'DELETE /api/essays/:id': {
    summary: 'Delete an essay',
    status: [204, 400, 401, 404, 500, 503],
  },
  'GET /api/book-reports': {
    summary:
      'List weekly book reports, newest week first (optional from and to dates, both included; up to 500); answers { reports } with weekStart, itemId, bookTitle, excerpt (the first line, up to 120 characters) and textLength, not the full text',
    query: reportListQuery,
    status: [200, 400, 401, 500, 503],
  },
  'GET /api/book-reports/:week': {
    summary: 'Get the book report of a week (the week starts on a Sunday)',
    params: { week: reportWeek },
    status: [200, 400, 401, 404, 500, 503],
  },
  'PUT /api/book-reports/:week': {
    summary:
      'Write the book report of a week (book title up to 200 characters, text up to 20,000 characters, optional reading item; not after the current week in Asia/Seoul); 201 when new, 200 when it replaced the report',
    params: { week: reportWeek },
    body: ['BookReportInput', reportInput],
    status: [200, 201, 400, 401, 413, 500, 503],
  },
  'DELETE /api/book-reports/:week': {
    summary: 'Delete the book report of a week',
    params: { week: reportWeek },
    status: [204, 400, 401, 404, 500, 503],
  },
  'GET /api/export': {
    summary:
      'Download every record as one JSON file (docs/export-format.md): { format, version, exportedAt, tables: { items, item_quotes, item_logs, learned_terms, audit_log } }',
    status: [200, 401, 500, 503],
  },
  'GET /api/export/items.csv': {
    summary:
      'Download the items as CSV (UTF-8 with BOM; details, sub_ratings, tags, and companions as JSON text; null is an empty unquoted field)',
    status: [200, 401, 500, 503],
  },
  'POST /api/restore': {
    summary:
      'Replace every record with a JSON export (docs/export-format.md, up to 100 MB). The whole file is checked first and written in one transaction, so a refused file changes nothing; answers { restored: { items, item_quotes, item_logs, learned_terms, audit_log } }',
    body: ['ExportFile', exportFile],
    status: [200, 400, 401, 413, 500, 503],
  },
  'GET /api/items/:id/photos': {
    summary:
      'List the photos of an item, oldest first; answers { photos: [{ id, contentType, sizeBytes, createdAt }], enabled } (enabled is false when no photo bucket is set up)',
    status: [200, 400, 401, 404, 500, 503],
  },
  'POST /api/items/:id/photos': {
    summary:
      'Add a photo sent as the raw request body: image/jpeg, image/png or image/webp (checked by its bytes too), up to 5 MB, at most 10 per item. The file name is not used; the S3 key is random (photos/<item id>/<uuid>.<ext>). 503 when no photo bucket is set up',
    status: [201, 400, 401, 404, 413, 500, 503],
  },
  'GET /api/items/:id/photos/:photoId': {
    summary:
      'Get the picture of one photo of the item (private cache for a day); size=thumb gets the small picture, or the original when the photo has none',
    query: photoQuery,
    status: [200, 400, 401, 404, 500, 503],
    produces: 'image/jpeg',
  },
  'PUT /api/items/:id/photos/:photoId/thumbnail': {
    summary:
      'Store the small picture of a photo, sent as the raw request body: image/jpeg, up to 512 kB. The browser makes it at upload; a photo without one shows the original',
    status: [204, 400, 401, 404, 413, 500, 503],
  },
  'DELETE /api/items/:id/photos/:photoId': {
    summary: 'Delete a photo of the item and its objects in the bucket',
    status: [204, 400, 401, 404, 500, 503],
  },
  'GET /api/calendar': {
    summary:
      'List the items with a planned or completed date in a month (month YYYY-MM, default this month in Asia/Seoul); answers { month, items }',
    query: calendarQuery,
    status: [200, 400, 401, 500, 503],
  },
  'GET /api/search': {
    summary:
      'Search items and essays for every word of q (1-100 characters, ignoring case); at most 20 records, newest first; answers { results } of { title, href, kind, snippet }',
    query: searchQuery,
    status: [200, 400, 401, 500, 503],
  },
  'GET /api/stats': {
    summary:
      'Statistics of the items completed in a year (year YYYY, default this year in Asia/Seoul): count per month and category, spending, average rating per category, top 5 rated; answers { year, completed, spendingKrw, months, categories, topRated }',
    query: statsQuery,
    status: [200, 400, 401, 500, 503],
  },
  // #300: the Level menu routes come with the central module (project-standards#1268).
  ...levelOperations,
};

export const document = buildOpenApi({
  title: 'Life Journal API',
  description:
    'Dates are YYYY-MM-DD (Asia/Seoul). Every route except /api/health needs the shared sign-in. Every error response is { error: English message }. Any /api path can also answer 429 (rate limit) with the same body.',
  errorDescription: 'English error message',
  operations,
  statusText: {
    200: 'Success',
    204: 'Success, no content',
    503: 'The shared sign-in service could not be reached',
  },
});
