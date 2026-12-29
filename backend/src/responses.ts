// What the app's own JSON routes answer (#429), for the operation table in openapi.ts. The API tests check real answers
// against these schemas (`expectResponse`), so a field that is added, renamed or left out fails a test until it is changed
// here too. The routes of the shared modules (sign-in, summary, settings, feedback, Level) are not described here.
import { z } from 'zod/v4';

import { CATEGORY_KEYS, EXPORT_TABLE_NAMES } from './contract.js';
import { LEVEL_TABLES } from './standard/level.js';

const id = z.int();
const count = z.int().min(0);
const day = z.iso.date();
/** A time in UTC, such as 2026-11-26T00:00:00.000Z. */
const time = z.iso.datetime();
const category = z.enum(CATEGORY_KEYS);
const stamps = { createdAt: time, updatedAt: time };

/** One page of a list: `nextOffset` is where the next page starts, or null on the last one. */
const page = { nextOffset: count.nullable(), total: count };

const itemHead = {
  id,
  category,
  subtype: z.string().nullable(),
  title: z.string(),
  status: z.enum(['wishlist', 'done']),
  plannedDate: day.nullable(),
  completedDate: day.nullable(),
  rating: z.number().nullable(),
};
export const item = z.object({
  ...itemHead,
  costKrw: count.nullable(),
  details: z.record(z.string(), z.union([z.string(), z.number()])),
  subRatings: z.record(z.string(), z.number()),
  review: z.string().nullable(),
  link: z.string().nullable(),
  tags: z.array(z.string()),
  companions: z.array(z.string()),
  ...stamps,
});
export const itemPage = z.object({ items: z.array(item), ...page });
export const itemNames = z.object({
  tags: z.array(z.string()),
  companions: z.array(z.string()),
});
export const importResult = z.object({
  added: count,
  skipped: count,
  byCategory: z.record(z.string(), count),
});

export const quote = z.object({
  id,
  itemId: id,
  text: z.string(),
  page: count.nullable(),
  note: z.string().nullable(),
  ...stamps,
});
export const quoteList = z.object({ quotes: z.array(quote) });

export const log = z.object({
  id,
  itemId: id,
  date: day,
  rating: z.number().nullable(),
  note: z.string().nullable(),
  costKrw: count.nullable(),
  ...stamps,
});
export const logList = z.object({ logs: z.array(log) });

export const photo = z.object({
  id,
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  sizeBytes: count,
  createdAt: time,
});
export const photoList = z.object({ photos: z.array(photo), enabled: z.boolean() });

const essayHead = {
  id,
  title: z.string(),
  writtenDate: day,
  status: z.enum(['draft', 'done']),
  tags: z.array(z.string()),
  ...stamps,
};
export const essay = z.object({ ...essayHead, body: z.string() });
export const essayPage = z.object({
  essays: z.array(z.object({ ...essayHead, wordCount: count })),
  ...page,
});
export const essayTags = z.object({ tags: z.array(z.string()) });

const reportHead = { weekStart: day, itemId: id.nullable(), bookTitle: z.string() };
export const bookReport = z.object({ ...reportHead, body: z.string(), ...stamps });
export const bookReportList = z.object({
  reports: z.array(z.object({ ...reportHead, excerpt: z.string(), textLength: count })),
});

export const calendarMonth = z.object({
  month: z.string().regex(/^\d{4}-\d{2}$/),
  items: z.array(z.object(itemHead)),
});

export const yearStatistics = z.object({
  year: z.string().regex(/^\d{4}$/),
  completed: count,
  spendingKrw: count,
  months: z.array(
    z.object({
      month: z.string().regex(/^\d{4}-\d{2}$/),
      total: count,
      spendingKrw: count,
      categories: z.record(z.string(), count),
    }),
  ),
  categories: z.array(
    z.object({
      category,
      completed: count,
      rated: count,
      averageRating: z.number().nullable(),
      spendingKrw: count,
    }),
  ),
  topRated: z.array(
    z.object({
      id,
      category,
      subtype: z.string().nullable(),
      title: z.string(),
      rating: z.number(),
      completedDate: day,
    }),
  ),
});

export const searchResults = z.object({
  results: z.array(
    z.object({
      title: z.string(),
      href: z.string(),
      kind: z.literal('content'),
      snippet: z.string().optional(),
    }),
  ),
});

export const learnedTerms = z.object({ learned: z.array(z.string()) });

export const health = z.object({
  ok: z.literal(true),
  service: z.literal('life-journal'),
  today: day,
  commit: z.string().nullable(),
});

const counts = <Name extends string>(names: readonly Name[]) =>
  z.object(Object.fromEntries(names.map((name) => [name, count])) as Record<Name, typeof count>);

/** Rows put back per table. `level` is there only when the file has a Level section and the owner restores it. */
export const restoreResult = z.object({
  restored: counts(EXPORT_TABLE_NAMES).extend({
    level: z
      .object({ restored: z.boolean(), deleted: count, added: counts(LEVEL_TABLES) })
      .optional(),
  }),
});
