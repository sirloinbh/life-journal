// Reading a chosen export file before a restore (#209). The server checks every row again; this only
// catches the wrong file early and gives the counts for the confirmation.

import type { ExportTableName } from '../../shared/contract';

/** The server's body limit for a restore (backend/src/restore.ts). */
export const MAX_RESTORE_BYTES = 100 * 1024 * 1024;

type Counts = Partial<Record<ExportTableName, number>>;

export type ExportSummary = {
  /** When the file was made, as written in it (Asia/Seoul), cut to minutes for the screen. */
  exportedAt: string;
  /** Rows per table; a table that an older file does not have is left out. */
  counts: Counts;
  /** Rows in the Level section, or undefined when the file has no such section. */
  levelRows: number | undefined;
  /** The parsed file, sent as it is. */
  body: unknown;
};

/** What each table of the file is called on screen, in the order of the text (#451). `always` names it at 0 too. */
const KINDS: Record<ExportTableName, { one: string; many: string; always?: true }> = {
  items: { one: 'item', many: 'items', always: true },
  item_quotes: { one: 'quote', many: 'quotes' },
  item_logs: { one: 'tasting or visit', many: 'tastings or visits' },
  // The pictures themselves are not in the file.
  item_photos: { one: 'photo record', many: 'photo records' },
  book_reports: { one: 'book report', many: 'book reports' },
  essays: { one: 'essay', many: 'essays' },
  learned_terms: { one: 'learned term', many: 'learned terms', always: true },
  audit_log: { one: 'history entry', many: 'history entries' },
};
const kinds = Object.entries(KINDS) as [ExportTableName, (typeof KINDS)[ExportTableName]][];
const LEVEL = 'Level data';

const listed = (parts: string[]) => new Intl.ListFormat('en-US').format(parts);

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** All rows of a section's tables, such as the Level section. */
const rowsIn = (tables: unknown) =>
  Object.values(isObject(tables) ? tables : {}).reduce<number>(
    (sum, rows) => sum + (Array.isArray(rows) ? rows.length : 0),
    0,
  );

/** The summary of an export file's text, or an Error that says what is wrong with it. */
export function summarizeExport(text: string): ExportSummary {
  let body: unknown;
  try {
    body = JSON.parse(text);
  } catch {
    throw new Error('This file is not a JSON export');
  }
  if (!isObject(body) || body['format'] !== 'life-journal-export') {
    throw new Error('This file is not a life-journal export');
  }
  if (body['version'] !== 1) {
    throw new Error('This app restores export version 1 only');
  }
  const tables = isObject(body['tables']) ? body['tables'] : {};
  if (!Array.isArray(tables['items']) || !Array.isArray(tables['learned_terms'])) {
    throw new Error('The file has no items or learned terms table');
  }
  const exportedAt = typeof body['exportedAt'] === 'string' ? body['exportedAt'] : '';
  return {
    exportedAt: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(exportedAt)
      ? exportedAt.slice(0, 16).replace('T', ' ')
      : 'an unknown time',
    counts: Object.fromEntries(
      kinds.flatMap(([table]) => {
        const rows = tables[table];
        return Array.isArray(rows) ? [[table, rows.length]] : [];
      }),
    ),
    levelRows: isObject(body['level']) ? rowsIn(body['level']['tables']) : undefined,
    body,
  };
}

/** "2 items, 1 quote, and 1 learned term": items and learned terms always, the other kinds only when there are some. */
export function describeCounts(counts: Counts, levelRows = 0) {
  const parts = kinds.flatMap(([table, { one, many, always }]) => {
    const value = counts[table] ?? 0;
    return value > 0 || always ? [`${value} ${value === 1 ? one : many}`] : [];
  });
  return listed(levelRows > 0 ? [...parts, LEVEL] : parts);
}

/** What the restore deletes without putting anything back, because the file holds none of it (#451). */
export function describeMissing({
  counts,
  levelRows,
}: Pick<ExportSummary, 'counts' | 'levelRows'>) {
  const missing = kinds.flatMap(([table, { many }]) => (counts[table] ? [] : [many]));
  if (levelRows === 0) missing.push(LEVEL);
  return [
    missing.length > 0 &&
      `The file has no ${new Intl.ListFormat('en-US', { type: 'disjunction' }).format(missing)}: any you have now will be deleted.`,
    levelRows === undefined && 'The file has no Level section: your Level data stays as it is.',
  ]
    .filter((text) => text !== false)
    .join(' ');
}
