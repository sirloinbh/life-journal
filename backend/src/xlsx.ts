// A small .xlsx writer and reader (#263) on top of fflate, which only does the zip part. It covers what the items
// workbook needs: sheets of text and number cells, a bold header row, text-formatted columns, drop-down lists, and a
// frozen header. Reading understands shared and inline strings, numbers, booleans, and date cells (as YYYY-MM-DD).
// Formulas are never evaluated: only the value Excel saved with a cell is read.
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

import { HttpError } from './standard/http.js';

export type Cell = string | number | null;

export type SheetInput = {
  name: string;
  rows: Cell[][];
  /** Column widths in characters, by column index. */
  widths?: number[];
  /** Columns (0-based) that keep what is typed as text, so Excel does not turn `2026-11-29` into a date. */
  textColumns?: number[];
  /** A drop-down list on the data rows of a column (0-based), from row 2 down. */
  lists?: { column: number; values: string[] }[];
};

export type SheetData = { name: string; rows: Cell[][] };

const DATA_ROWS = 2000; // Rows below the header that get a drop-down list.
// Limits on what is unzipped into memory, against a zip bomb.
const MAX_UNZIPPED = 50_000_000; // Bytes of all the parts read, together.
const MAX_SHEETS = 20;
// The parts read besides the worksheets: workbook, relationships, shared strings, styles.
const MAX_PARTS = MAX_SHEETS + 4;
const MAX_ROWS = 20_000;
const MAX_COLUMNS = 200;

// ---------- writing ----------

// Characters XML 1.0 cannot hold would make Excel refuse the file.
const isXmlChar = (char: string) => {
  const code = char.charCodeAt(0);
  return code >= 0x20
    ? code !== 0xfffe && code !== 0xffff
    : code === 9 || code === 10 || code === 13;
};

const escapeXml = (value: string) =>
  [...value]
    .filter(isXmlChar)
    .join('')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

/** Column letters of a 0-based index: 0 → A, 26 → AA. */
export function columnName(index: number) {
  let name = '';
  for (let n = index + 1; n > 0; n = Math.floor((n - 1) / 26)) {
    name = String.fromCharCode(65 + ((n - 1) % 26)) + name;
  }
  return name;
}

// Style 0: default. 1: bold header. 2: text.
const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/><xf numFmtId="49" fontId="0" fillId="0" borderId="0" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;

function cellXml(cell: Cell, ref: string, header: boolean) {
  const style = header ? ' s="1"' : '';
  if (cell === null || cell === '') return header ? `<c r="${ref}"${style}/>` : '';
  if (typeof cell === 'number') return `<c r="${ref}"${style}><v>${String(cell)}</v></c>`;
  return `<c r="${ref}" t="inlineStr"${style}><is><t xml:space="preserve">${escapeXml(cell)}</t></is></c>`;
}

function sheetXml(sheet: SheetInput) {
  const columns = Math.max(0, ...sheet.rows.map((row) => row.length));
  const widths = sheet.widths ?? [];
  const text = new Set(sheet.textColumns ?? []);
  const cols = Array.from({ length: columns }, (_, index) => {
    const width = widths[index] ?? 14;
    const style = text.has(index) ? ' style="2"' : '';
    return `<col min="${index + 1}" max="${index + 1}" width="${width}" customWidth="1"${style}/>`;
  }).join('');
  const rows = sheet.rows
    .map((row, rowIndex) => {
      const cells = row
        .map((cell, index) => cellXml(cell, `${columnName(index)}${rowIndex + 1}`, rowIndex === 0))
        .join('');
      return cells ? `<row r="${rowIndex + 1}">${cells}</row>` : '';
    })
    .join('');
  const lists = (sheet.lists ?? []).map(
    ({ column, values }) =>
      `<dataValidation type="list" allowBlank="1" showErrorMessage="1" sqref="${columnName(column)}2:${columnName(column)}${DATA_ROWS + 1}"><formula1>"${escapeXml(values.join(','))}"</formula1></dataValidation>`,
  );
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="15"/>${cols ? `<cols>${cols}</cols>` : ''}<sheetData>${rows}</sheetData>${lists.length > 0 ? `<dataValidations count="${lists.length}">${lists.join('')}</dataValidations>` : ''}</worksheet>`;
}

/** The bytes of an .xlsx file with these sheets, in order. */
export function writeXlsx(sheets: SheetInput[]): Uint8Array {
  const files: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_, index) => `<Override PartName="/xl/worksheets/sheet${index + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`,
    ),
    '_rels/.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`,
    ),
    'xl/workbook.xml': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((sheet, index) => `<sheet name="${escapeXml(sheet.name)}" sheetId="${index + 1}" r:id="rId${index + 1}"/>`).join('')}</sheets></workbook>`,
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_, index) => `<Relationship Id="rId${index + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${index + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`,
    ),
    'xl/styles.xml': strToU8(STYLES),
  };
  sheets.forEach((sheet, index) => {
    files[`xl/worksheets/sheet${index + 1}.xml`] = strToU8(sheetXml(sheet));
  });
  return zipSync(files);
}

// ---------- reading ----------

const unescapeXml = (value: string) =>
  value.replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_match, entity: string) => {
    switch (entity.toLowerCase()) {
      case 'amp':
        return '&';
      case 'lt':
        return '<';
      case 'gt':
        return '>';
      case 'quot':
        return '"';
      case 'apos':
        return "'";
      default: {
        const code =
          entity[1]?.toLowerCase() === 'x'
            ? parseInt(entity.slice(2), 16)
            : Number(entity.slice(1));
        return Number.isInteger(code) && code >= 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : '';
      }
    }
  });

function attributes(source: string) {
  const found: Record<string, string> = {};
  for (const [, name, quoted, single] of source.matchAll(
    /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g,
  )) {
    if (name === undefined) continue;
    found[name] = unescapeXml(quoted ?? single ?? '');
  }
  return found;
}

/** The text of every <t> inside a fragment, skipping phonetic hints. */
function textOf(fragment: string) {
  const withoutPhonetic = fragment.replace(/<rPh\b[\s\S]*?<\/rPh>/g, '');
  return [...withoutPhonetic.matchAll(/<t\b[^>]*?(?:\/>|>([\s\S]*?)<\/t>)/g)]
    .map(([, text]) => unescapeXml(text ?? ''))
    .join('');
}

const BUILT_IN_DATE_FORMATS = new Set([14, 15, 16, 17, 18, 19, 20, 21, 22, 45, 46, 47]);

/** Which cell styles (indexes into cellXfs) hold dates. */
function dateStyles(styles: string | undefined) {
  const found = new Set<number>();
  if (!styles) return found;
  const custom = new Map<number, string>();
  for (const [, source] of styles.matchAll(/<numFmt\b([^>]*?)\/?>/g)) {
    const attrs = attributes(source ?? '');
    const { numFmtId, formatCode } = {
      numFmtId: attrs['numFmtId'],
      formatCode: attrs['formatCode'],
    };
    if (numFmtId && formatCode) custom.set(Number(numFmtId), formatCode);
  }
  const xfs = /<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/.exec(styles)?.[1] ?? '';
  [...xfs.matchAll(/<xf\b([^>]*?)(?:\/>|>)/g)].forEach(([, source], index) => {
    const id = Number(attributes(source ?? '')['numFmtId'] ?? 0);
    const code = custom.get(id);
    // A custom date format has a year or a day outside quotes and brackets and no "General".
    const isDate =
      code === undefined
        ? BUILT_IN_DATE_FORMATS.has(id)
        : /[yd]/i.test(code.replace(/"[^"]*"|\[[^\]]*\]|\\./g, ''));
    if (isDate) found.add(index);
  });
  return found;
}

/** An Excel serial day number as YYYY-MM-DD, or null when it is not a plausible date. */
function serialToDate(serial: number) {
  if (!Number.isFinite(serial) || serial < 1 || serial >= 2_958_466) return null;
  const days = Math.floor(serial);
  // Excel counts 1900-02-29 although it never existed, so days before March 1900 shift by one.
  const millis = Date.UTC(1899, 11, 30) + (days < 61 ? days + 1 : days) * 86_400_000;
  return new Date(millis).toISOString().slice(0, 10);
}

function columnIndex(ref: string) {
  const letters = /^[A-Z]+/i.exec(ref)?.[0].toUpperCase() ?? '';
  let index = 0;
  for (const letter of letters) index = index * 26 + letter.charCodeAt(0) - 64;
  return index - 1;
}

const invalidFile = () => new HttpError(400, 'The file is not a valid .xlsx workbook');

/** The sheets of an .xlsx file with their cells. Empty rows stay as empty arrays so row numbers match Excel. */
export function readXlsx(data: Uint8Array): SheetData[] {
  let files: Record<string, Uint8Array>;
  try {
    let parts = 0;
    let bytes = 0;
    files = unzipSync(data, {
      filter: ({ name, size, originalSize }) => {
        const read =
          /^xl\/(workbook\.xml|_rels\/workbook\.xml\.rels|sharedStrings\.xml|styles\.xml|worksheets\/[^/]+\.xml)$/.test(
            name,
          );
        if (!read) return false;
        parts += 1;
        // A stored part is copied at its packed size, whatever size it declares.
        bytes += Math.max(size, originalSize);
        // Thrown before this part is inflated.
        if (parts > MAX_PARTS || bytes > MAX_UNZIPPED) throw invalidFile();
        return true;
      },
    });
  } catch {
    throw invalidFile();
  }
  const part = (name: string) => (files[name] ? strFromU8(files[name]) : undefined);
  const workbook = part('xl/workbook.xml');
  if (!workbook) throw invalidFile();

  const targets = new Map<string, string>();
  for (const [, source] of (part('xl/_rels/workbook.xml.rels') ?? '').matchAll(
    /<Relationship\b([^>]*?)\/?>/g,
  )) {
    const attrs = attributes(source ?? '');
    const id = attrs['Id'];
    const target = attrs['Target'];
    if (id && target) {
      targets.set(id, target.replace(/^\/?(xl\/)?/, 'xl/'));
    }
  }
  const strings = [
    ...(part('xl/sharedStrings.xml') ?? '').matchAll(/<si\b[^>]*?(?:\/>|>([\s\S]*?)<\/si>)/g),
  ].map(([, fragment]) => textOf(fragment ?? ''));
  const dates = dateStyles(part('xl/styles.xml'));
  const date1904 = /<workbookPr\b[^>]*date1904\s*=\s*"(?:1|true)"/i.test(workbook);

  const sheets: SheetData[] = [];
  for (const [, source] of workbook.matchAll(/<sheet\b([^>]*?)\/?>/g)) {
    const attrs = attributes(source ?? '');
    const path = targets.get(attrs['r:id'] ?? '');
    const xml = path ? part(path) : undefined;
    const sheetName = attrs['name'];
    // Several entries may point to one part, so the sheets are counted too.
    if (sheetName === undefined || xml === undefined || sheets.length >= MAX_SHEETS) {
      throw invalidFile();
    }
    const rows: Cell[][] = [];
    for (const [, rowSource, body] of xml.matchAll(/<row\b([^>]*?)(?:\/>|>([\s\S]*?)<\/row>)/g)) {
      const rowNumber = Number(attributes(rowSource ?? '')['r'] ?? rows.length + 1);
      if (!Number.isInteger(rowNumber) || rowNumber < 1 || rowNumber > MAX_ROWS) {
        throw new HttpError(400, `A sheet has more than ${MAX_ROWS} rows`);
      }
      const cells: Cell[] = [];
      let next = 0;
      for (const [, cellSource, inner] of (body ?? '').matchAll(
        /<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,
      )) {
        const cell = attributes(cellSource ?? '');
        const ref = cell['r'];
        const column = ref ? columnIndex(ref) : next;
        next = column + 1;
        if (column < 0 || column >= MAX_COLUMNS) {
          if (column >= MAX_COLUMNS)
            throw new HttpError(400, `A sheet has more than ${MAX_COLUMNS} columns`);
          continue;
        }
        const raw = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(inner ?? '')?.[1];
        let value: Cell = null;
        switch (cell['t']) {
          case 's':
            value = raw === undefined ? null : (strings[Number(raw)] ?? null);
            break;
          case 'inlineStr':
            value = textOf(inner ?? '');
            break;
          case 'str':
          case 'd':
            value = raw === undefined ? null : unescapeXml(raw);
            break;
          case 'b':
            value = raw === undefined ? null : raw.trim() === '1' ? 'TRUE' : 'FALSE';
            break;
          case 'e':
            value = null;
            break;
          default: {
            const number = raw === undefined ? NaN : Number(raw);
            if (Number.isNaN(number)) break;
            value = dates.has(Number(cell['s'] ?? 0))
              ? serialToDate(date1904 ? number + 1462 : number)
              : number;
          }
        }
        while (cells.length < column) cells.push(null);
        cells[column] = value;
      }
      while (rows.length < rowNumber - 1) rows.push([]);
      rows[rowNumber - 1] = cells;
    }
    sheets.push({ name: sheetName, rows });
  }
  return sheets;
}
