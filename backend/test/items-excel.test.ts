import assert from 'node:assert/strict';
import { test } from 'node:test';

import { CATEGORIES } from '../src/contract.js';
import { exportFile, parseWorkbook, templateFile } from '../src/items-excel.js';
import { type Cell, readXlsx, writeXlsx } from '../src/xlsx.js';

const TODAY = '2026-11-29';
const parse = (rows: Record<string, Cell[][]>) =>
  parseWorkbook(
    writeXlsx(Object.entries(rows).map(([name, sheet]) => ({ name, rows: sheet }))),
    TODAY,
  );

test('the template has one sheet per category plus Notes, and imports as only its example rows', () => {
  const sheets = readXlsx(templateFile());
  assert.deepEqual(
    sheets.map(({ name }) => name),
    [...CATEGORIES.map(({ label }) => label), 'Notes'],
  );
  const { items, errors } = parseWorkbook(templateFile(), TODAY);
  assert.deepEqual(errors, []);
  assert.deepEqual(
    items.map(({ item }) => [item.category, item.status]),
    CATEGORIES.map(({ key }) => [key, 'wishlist']),
  );
  const movies = sheets.find(({ name }) => name === 'Movies & TV')!;
  assert.deepEqual(movies.rows[0]!.slice(0, 3), ['Title', 'Subtype', 'Status']);
  assert.equal(movies.rows[1]![1], 'Movie');
  const restaurant = sheets.find(({ name }) => name === 'Restaurants')!;
  assert.ok(restaurant.rows[0]!.includes('Naver Map link'));
});

test('a filled row becomes an item with labels, comma lists, dates, and ratings read', () => {
  const { items, errors } = parse({
    'Movies & TV': [
      [
        'Title',
        'Subtype',
        'Status',
        'Completed date',
        'Cost (KRW)',
        'Tags',
        'Rating',
        'Director',
        'Rating: Story',
        'Link',
      ],
      [
        ' 기생충 ',
        'movie',
        'done',
        '2026-11-01',
        '15,000',
        'korean, ,Award',
        4.5,
        '봉준호',
        5,
        'https://example.com/m',
      ],
      [],
    ],
  });
  assert.deepEqual(errors, []);
  assert.deepEqual(items[0]!.item, {
    category: 'screen',
    subtype: 'movie',
    title: '기생충',
    status: 'done',
    costKrw: 15000,
    plannedDate: null,
    completedDate: '2026-11-01',
    details: { director: '봉준호' },
    rating: 4.5,
    subRatings: { story: 5 },
    review: null,
    link: 'https://example.com/m',
    tags: ['korean', 'Award'],
    companions: [],
  });
});

test('bad rows are reported by sheet and row with the item API messages, and every sheet is checked', () => {
  const { items, errors } = parse({
    Reading: [
      ['Title', 'Status', 'Completed date', 'Cost (KRW)', 'Link'],
      ['Good', null, null, null, null],
      [null, null, null, null, null],
      ['Done without a date', 'Done', null, null, null],
      ['Bad cost', null, null, 'free', null],
      ['Bad link', null, null, null, 'ftp://x'],
    ],
    Travel: [
      ['Title', 'Status'],
      ['Future', 'Done'],
    ],
    Coffee: [
      ['Title', 'Nope'],
      ['x', 'y'],
    ],
    Gadgets: [['Title']],
  });
  assert.equal(items.length, 1);
  assert.deepEqual(errors, [
    { sheet: 'Reading', row: 4, message: 'Completed items need a completed date' },
    { sheet: 'Reading', row: 5, message: 'Cost must be a whole number of won, 0 or more' },
    {
      sheet: 'Reading',
      row: 6,
      message: 'Link must be an address that starts with http:// or https://',
    },
    { sheet: 'Travel', row: 2, message: 'Completed items need a completed date' },
    { sheet: 'Coffee', row: 1, message: 'The column "Nope" is not known' },
    { sheet: 'Gadgets', row: 1, message: 'This sheet is not one of the categories' },
  ]);
});

test('a sheet without a Title column, a wrong subtype, and a date after today are reported', () => {
  const { errors } = parse({
    Reading: [['Author'], ['Han']],
    Stage: [
      ['Title', 'Subtype', 'Status', 'Completed date'],
      ['Show', 'play', 'done', '2027-01-01'],
      ['Show 2', null, null, null],
    ],
  });
  assert.deepEqual(errors, [
    { sheet: 'Reading', row: 1, message: 'The header row needs a Title column' },
    { sheet: 'Stage', row: 2, message: 'Completed date cannot be after today' },
    { sheet: 'Stage', row: 3, message: 'The subtype is not valid for Stage items' },
  ]);
});

test('an export of items is read back as the same items', () => {
  const place = {
    category: 'restaurant',
    subtype: null,
    title: '을지로 노가리집',
    status: 'done' as const,
    costKrw: 30000,
    plannedDate: null,
    completedDate: '2026-11-20',
    details: { area: '을지로', cuisine: '한식' },
    rating: 4,
    subRatings: { taste: 4.5, value: 3.5 },
    review: 'Line one\nLine two',
    link: 'https://naver.me/abc',
    tags: ['beer', 'late night'],
    companions: ['민지'],
  };
  const { items, errors } = parseWorkbook(exportFile([place]), TODAY);
  assert.deepEqual(errors, []);
  assert.deepEqual(
    items.map(({ item }) => item),
    [place],
  );
});
