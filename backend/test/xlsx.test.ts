import assert from 'node:assert/strict';
import { test } from 'node:test';

import { strToU8, zipSync } from 'fflate';

import { columnName, readXlsx, writeXlsx } from '../src/xlsx.js';

const workbook = (sheet: string, extra: Record<string, Uint8Array> = {}) =>
  zipSync({
    'xl/workbook.xml': strToU8(
      '<workbook><sheets><sheet name="Reading" sheetId="1" r:id="rId1"/></sheets></workbook>',
    ),
    'xl/_rels/workbook.xml.rels': strToU8(
      '<Relationships><Relationship Id="rId1" Target="worksheets/sheet1.xml"/></Relationships>',
    ),
    'xl/worksheets/sheet1.xml': strToU8(sheet),
    ...extra,
  });

test('column names count like Excel', () => {
  assert.deepEqual([0, 25, 26, 27, 701, 702].map(columnName), ['A', 'Z', 'AA', 'AB', 'ZZ', 'AAA']);
});

test('what is written is read back, with Korean text, markup characters, line breaks, and empty cells', () => {
  const rows = [
    ['Title', 'Cost', 'Note'],
    ['데미안 & <친구> "따옴표"', 15000, 'Line one\nLine two'],
    [],
    ['  spaces  ', 0.5, null],
  ];
  const read = readXlsx(
    writeXlsx([
      { name: 'Reading', rows },
      { name: 'Movies & TV', rows: [['A']] },
    ]),
  );
  assert.deepEqual(
    read.map(({ name }) => name),
    ['Reading', 'Movies & TV'],
  );
  assert.deepEqual(read[0]!.rows, [
    ['Title', 'Cost', 'Note'],
    ['데미안 & <친구> "따옴표"', 15000, 'Line one\nLine two'],
    [],
    ['  spaces  ', 0.5],
  ]);
});

test('a file Excel saved is read: shared strings, date cells, booleans, and skipped columns', () => {
  const sheet = `<worksheet><sheetData>
    <row r="1"><c r="A1" t="s"><v>0</v></c><c r="C1" t="s"><v>1</v></c></row>
    <row r="3"><c r="A3" s="1"><v>46387</v></c><c r="B3" t="b"><v>1</v></c><c r="C3"><v>12</v></c><c r="D3" t="e"><v>#N/A</v></c></row>
  </sheetData></worksheet>`;
  const file = workbook(sheet, {
    'xl/sharedStrings.xml': strToU8(
      '<sst><si><t>Title</t></si><si><r><t>Rich </t></r><r><t>text</t></r><rPh><t>x</t></rPh></si></sst>',
    ),
    'xl/styles.xml': strToU8(
      '<styleSheet><cellXfs count="2"><xf numFmtId="0"/><xf numFmtId="14"/></cellXfs></styleSheet>',
    ),
  });
  assert.deepEqual(readXlsx(file), [
    {
      name: 'Reading',
      rows: [['Title', null, 'Rich text'], [], ['2026-12-31', 'TRUE', 12, null]],
    },
  ]);
});

test('bytes that are not an .xlsx workbook are a 400 in English', () => {
  for (const bytes of [strToU8('just text'), zipSync({ 'a.txt': strToU8('x') })]) {
    assert.throws(
      () => readXlsx(bytes),
      (error: { status?: number; message?: string }) =>
        error.status === 400 && error.message === 'The file is not a valid .xlsx workbook',
    );
  }
});

test('a row number far beyond the limit is refused instead of filling memory', () => {
  const file = workbook(
    '<worksheet><sheetData><row r="900000"><c r="A900000"><v>1</v></c></row></sheetData></worksheet>',
  );
  assert.throws(() => readXlsx(file), /more than 20000 rows/);
});

const invalid = (error: { status?: number; message?: string }) =>
  error.status === 400 && error.message === 'The file is not a valid .xlsx workbook';

test('a workbook that unzips to more than the total limit is refused (#452)', () => {
  const big = new Uint8Array(9_000_000).fill(32);
  const extra = Object.fromEntries(
    [2, 3, 4, 5, 6, 7].map((n) => [`xl/worksheets/sheet${n}.xml`, big]),
  );
  assert.throws(() => readXlsx(workbook('<worksheet/>', extra)), invalid);
});

test('a workbook with too many worksheets is refused (#452)', () => {
  const extra = Object.fromEntries(
    Array.from({ length: 30 }, (_, i) => [
      `xl/worksheets/sheet${i + 2}.xml`,
      strToU8('<worksheet/>'),
    ]),
  );
  assert.throws(() => readXlsx(workbook('<worksheet/>', extra)), invalid);
  const repeated = workbook('<worksheet/>', {
    'xl/workbook.xml': strToU8(
      `<workbook><sheets>${'<sheet name="S" r:id="rId1"/>'.repeat(21)}</sheets></workbook>`,
    ),
  });
  assert.throws(() => readXlsx(repeated), invalid);
});
