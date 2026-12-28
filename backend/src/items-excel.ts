// The bucket list as an Excel file (#263): GET /api/items/export.xlsx, GET /api/items/template.xlsx, and
// POST /api/items/import. One sheet per category; the layout is in docs/excel-format.md. An import checks every row with
// the item API's own rules, then adds the new rows in one transaction, or adds nothing.
import express, { type Router } from 'express';
import type { Pool } from 'pg';

import { CATEGORIES, type CategoryRule, SCORES } from './contract.js';
import { parseItem } from './items-schema.js';
import { COLUMNS, insertItem } from './items-store.js';
import { withTransaction } from './standard/db.js';
import { checkUpload } from './standard/files.js';
import { HttpError } from './standard/http.js';
import { type Cell, readXlsx, type SheetInput, writeXlsx } from './xlsx.js';

const IMPORT_LIMIT = '5mb';
const XLSX_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const MAX_REPORTED_ERRORS = 20;
const NOTES_SHEET = 'Notes';
const STATUS_LABELS = { wishlist: 'Want to do', done: 'Done' } as const;

type Row = {
  category: string;
  subtype: string | null;
  title: string;
  status: 'wishlist' | 'done';
  costKrw: number | null;
  plannedDate: string | null;
  completedDate: string | null;
  details: Record<string, unknown>;
  rating: number | null;
  subRatings: Record<string, unknown>;
  review: string | null;
  link: string | null;
  tags: string[];
  companions: string[];
};

type Column = {
  header: string;
  /** What kind of cell the column holds, for drop-downs and the text format. */
  kind: 'text' | 'date' | 'list' | 'number';
  values?: string[];
  /** Reads the cell into the request field it fills. */
  read: (cell: Cell, request: Record<string, unknown>) => void;
  /** The cell to write for a stored item. */
  write: (item: Row) => Cell;
  example: Cell;
};

const text = (cell: Cell) => {
  if (cell === null) return '';
  return (typeof cell === 'number' ? String(cell) : cell).trim();
};
const isBlank = (cell: Cell) => text(cell) === '';

// A number cell stays a number; text that looks like a number becomes one; anything else goes on as text so the item
// rules answer with their own message.
const numberOrText = (cell: Cell) => {
  if (typeof cell === 'number') return cell;
  const value = text(cell).replaceAll(',', '');
  return /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : text(cell);
};

const names = (cell: Cell) =>
  text(cell)
    .split(',')
    .map((name) => name.trim())
    .filter((name) => name !== '');

const header = (name: string) => name.normalize('NFC').trim().toLowerCase();

function columnsOf(rule: CategoryRule): Column[] {
  const subtypeLabels = rule.subtypes.map(({ label }) => label);
  const columns: Column[] = [
    {
      header: 'Title',
      kind: 'text',
      read: (cell, request) => (request['title'] = text(cell)),
      write: (item) => item.title,
      example: `Example ${rule.label} item`,
    },
  ];
  if (rule.subtypes.length > 0) {
    columns.push({
      header: 'Subtype',
      kind: 'list',
      values: subtypeLabels,
      read: (cell, request) => {
        const value = text(cell);
        const match = rule.subtypes.find(
          (subtype) =>
            header(subtype.label) === header(value) || header(subtype.value) === header(value),
        );
        request['subtype'] = value === '' ? null : (match?.value ?? value);
      },
      write: (item) => rule.subtypes.find(({ value }) => value === item.subtype)?.label ?? null,
      example: rule.subtypes[0]?.label ?? null,
    });
  }
  columns.push(
    {
      header: 'Status',
      kind: 'list',
      values: Object.values(STATUS_LABELS),
      read: (cell, request) => {
        const value = header(text(cell));
        if (value === '') return;
        const found = Object.entries(STATUS_LABELS).find(
          ([key, label]) => value === key || value === header(label),
        );
        request['status'] = found?.[0] ?? text(cell);
      },
      write: (item) => STATUS_LABELS[item.status],
      example: STATUS_LABELS.wishlist,
    },
    {
      header: 'Planned date',
      kind: 'date',
      read: (cell, request) => (request['plannedDate'] = isBlank(cell) ? null : text(cell)),
      write: (item) => item.plannedDate,
      example: null,
    },
    {
      header: 'Completed date',
      kind: 'date',
      read: (cell, request) => (request['completedDate'] = isBlank(cell) ? null : text(cell)),
      write: (item) => item.completedDate,
      example: null,
    },
    {
      header: 'Cost (KRW)',
      kind: 'number',
      read: (cell, request) => (request['costKrw'] = isBlank(cell) ? null : numberOrText(cell)),
      write: (item) => item.costKrw,
      example: null,
    },
    {
      header: rule.linkLabel ?? 'Link',
      kind: 'text',
      read: (cell, request) => (request['link'] = isBlank(cell) ? null : text(cell)),
      write: (item) => item.link,
      example: null,
    },
    {
      header: 'Tags',
      kind: 'text',
      read: (cell, request) => (request['tags'] = names(cell)),
      write: (item) => (item.tags.length > 0 ? item.tags.join(', ') : null),
      example: null,
    },
    {
      header: 'Companions',
      kind: 'text',
      read: (cell, request) => (request['companions'] = names(cell)),
      write: (item) => (item.companions.length > 0 ? item.companions.join(', ') : null),
      example: null,
    },
    {
      header: 'Rating',
      kind: 'list',
      values: SCORES.map(String),
      read: (cell, request) => (request['rating'] = isBlank(cell) ? null : numberOrText(cell)),
      write: (item) => item.rating,
      example: null,
    },
    {
      header: 'Review',
      kind: 'text',
      read: (cell, request) => (request['review'] = isBlank(cell) ? null : text(cell)),
      write: (item) => item.review,
      example: null,
    },
  );
  for (const field of rule.fields) {
    columns.push({
      header: field.label,
      kind: 'text',
      read: (cell, request) => {
        if (isBlank(cell)) return;
        (request['details'] as Record<string, unknown>)[field.key] =
          field.type === 'year' ? numberOrText(cell) : text(cell);
      },
      write: (item) => {
        const value = item.details[field.key];
        return typeof value === 'number' || typeof value === 'string' ? value : null;
      },
      example: null,
    });
  }
  for (const criterion of rule.criteria) {
    columns.push({
      header: `Rating: ${criterion.label}`,
      kind: 'list',
      values: SCORES.map(String),
      read: (cell, request) => {
        if (isBlank(cell)) return;
        (request['subRatings'] as Record<string, unknown>)[criterion.key] = numberOrText(cell);
      },
      write: (item) => {
        const value = item.subRatings[criterion.key];
        return typeof value === 'number' ? value : null;
      },
      example: null,
    });
  }
  return columns;
}

const layouts = CATEGORIES.map((rule) => ({ rule, columns: columnsOf(rule) }));

function sheetOf(
  { rule, columns }: (typeof layouts)[number],
  rows: Row[],
  extra: { example?: boolean } = {},
): SheetInput {
  const body = extra.example
    ? [columns.map(({ example }) => example)]
    : rows.map((item) => columns.map(({ write }) => write(item)));
  return {
    name: rule.label,
    rows: [columns.map(({ header: name }) => name), ...body],
    widths: columns.map(({ header: name, kind }) =>
      Math.max(name.length + 4, name === 'Title' ? 30 : kind === 'date' ? 14 : 16),
    ),
    textColumns: columns.flatMap(({ kind }, index) => (kind === 'date' ? [index] : [])),
    lists: columns.flatMap(({ values }, index) => (values ? [{ column: index, values }] : [])),
  };
}

const NOTES = [
  ['How to fill in this file'],
  ['One sheet per category. Keep the header row (row 1) as it is.'],
  [
    'Each row after it is one item. Delete the example rows before you import, or the examples are added too.',
  ],
  ['Title is required. Dates are YYYY-MM-DD. Cost is a whole number of won.'],
  [
    'Status is "Want to do" or "Done". Done items need a completed date; items that are not done cannot have a date, rating, or review.',
  ],
  ['Tags and Companions: separate names with commas.'],
  ['Ratings go from 0.5 to 5 in steps of 0.5.'],
  ['Rows with the same category and title as an item already in the app are skipped.'],
  [
    'The whole import is checked first. If a row is wrong, nothing is added and the message names the sheet and row.',
  ],
].map((row): Cell[] => row);

export const templateFile = () =>
  writeXlsx([
    ...layouts.map((layout) => sheetOf(layout, [], { example: true })),
    { name: NOTES_SHEET, rows: NOTES, widths: [110] },
  ]);

export const exportFile = (rows: Row[]) =>
  writeXlsx([
    ...layouts.map((layout) =>
      sheetOf(
        layout,
        rows.filter(({ category }) => category === layout.rule.key),
      ),
    ),
    { name: NOTES_SHEET, rows: NOTES, widths: [110] },
  ]);

export type ImportError = { sheet: string; row: number; message: string };

type ImportRow = { sheet: string; row: number; item: ReturnType<typeof parseItem> };

function messagesOf(error: unknown): string {
  if (error instanceof HttpError) return error.message;
  const issues = (error as { name?: string; issues?: { message?: unknown }[] }).issues;
  if (Array.isArray(issues) && issues.length > 0) {
    return issues
      .slice(0, 3)
      .map((issue) => String(issue.message))
      .join(', ');
  }
  throw error;
}

/** Reads and checks a whole workbook. `errors` is empty when every row is valid. */
export function parseWorkbook(bytes: Uint8Array, today: string) {
  const sheets = readXlsx(bytes);
  const items: ImportRow[] = [];
  const errors: ImportError[] = [];
  for (const sheet of sheets) {
    if (sheet.name === NOTES_SHEET) continue;
    const layout = layouts.find(({ rule }) => header(rule.label) === header(sheet.name));
    if (!layout) {
      errors.push({
        sheet: sheet.name,
        row: 1,
        message: 'This sheet is not one of the categories',
      });
      continue;
    }
    const titles = (sheet.rows[0] ?? []).map((cell) => header(text(cell)));
    const positions = layout.columns.map((column) => titles.indexOf(header(column.header)));
    const unknown = titles.findIndex((title, index) => title !== '' && !positions.includes(index));
    if (positions[0] === -1) {
      errors.push({ sheet: sheet.name, row: 1, message: 'The header row needs a Title column' });
      continue;
    }
    if (unknown !== -1) {
      errors.push({
        sheet: sheet.name,
        row: 1,
        message: `The column "${text(sheet.rows[0]?.[unknown] ?? null)}" is not known`,
      });
      continue;
    }
    sheet.rows.slice(1).forEach((cells, offset) => {
      if (cells.every(isBlank)) return;
      const row = offset + 2;
      const request: Record<string, unknown> = {
        category: layout.rule.key,
        details: {},
        subRatings: {},
      };
      layout.columns.forEach((column, index) => {
        const position = positions[index];
        column.read(
          position === undefined || position === -1 ? null : (cells[position] ?? null),
          request,
        );
      });
      try {
        items.push({ sheet: sheet.name, row, item: parseItem(request, today) });
      } catch (error) {
        errors.push({ sheet: sheet.name, row, message: messagesOf(error) });
      }
    });
  }
  return { items, errors };
}

const describe = ({ sheet, row, message }: ImportError) => `${sheet}, row ${row}: ${message}`;

export function addExcelRoutes(router: Router, pool: Pool, today: () => string) {
  router.get('/export.xlsx', async (_req, res) => {
    const { rows } = await pool.query<Row>(`SELECT ${COLUMNS} FROM items ORDER BY id`);
    res.set('Cache-Control', 'no-store');
    res.attachment(`life-journal-items-${today()}.xlsx`);
    res.type(XLSX_TYPE);
    res.send(Buffer.from(exportFile(rows)));
  });

  router.get('/template.xlsx', (_req, res) => {
    res.set('Cache-Control', 'no-store');
    res.attachment('life-journal-items-template.xlsx');
    res.type(XLSX_TYPE);
    res.send(Buffer.from(templateFile()));
  });

  router.post(
    '/import',
    express.raw({ type: () => true, limit: IMPORT_LIMIT }),
    async (req, res) => {
      const body: unknown = req.body;
      if (!Buffer.isBuffer(body) || body.length === 0) {
        throw new HttpError(400, 'Choose an .xlsx file to import');
      }
      // The type comes from the bytes (#417); the reader then checks the workbook itself.
      if (!checkUpload(body, { maxBytes: 5 * 1024 * 1024, allow: ['xlsx', 'zip'] }).ok) {
        throw new HttpError(400, 'The file is not a valid .xlsx workbook');
      }
      const { items, errors } = parseWorkbook(body, today());
      if (errors.length > 0) {
        const shown = errors.slice(0, MAX_REPORTED_ERRORS);
        const more =
          errors.length > shown.length ? ` (and ${errors.length - shown.length} more)` : '';
        res.status(400).json({
          error: `Nothing was imported. ${shown[0] ? describe(shown[0]) : ''}${more}`,
          errors: shown,
        });
        return;
      }
      const result = await withTransaction(pool, async (client) => {
        // The same category and title as an item already there (or earlier in this file) is skipped, never changed.
        const known = new Set(
          (
            await client.query<{ category: string; title: string }>(
              'SELECT category, title FROM items',
            )
          ).rows.map(({ category, title }) => `${category}\u0000${title}`),
        );
        const added: Record<string, number> = {};
        let skipped = 0;
        for (const { item } of items) {
          const key = `${item.category}\u0000${item.title}`;
          if (known.has(key)) {
            skipped += 1;
            continue;
          }
          known.add(key);
          await insertItem(client, item);
          added[item.category] = (added[item.category] ?? 0) + 1;
        }
        return {
          added: Object.values(added).reduce((sum, count) => sum + count, 0),
          skipped,
          byCategory: added,
        };
      });
      res.json(result);
    },
  );
}
