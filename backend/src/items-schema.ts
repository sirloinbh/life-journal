import { z } from 'zod/v4';

import {
  CATEGORIES as CATEGORY_RULES,
  CATEGORY_KEYS,
  type CategoryKey,
  type CategoryRule,
  type DetailField,
  MAX_ITEM_NAME_LENGTH,
  MAX_ITEM_NAMES,
  MAX_ITEM_TITLE_LENGTH,
  MAX_REVIEW_LENGTH,
  MAX_REVIEW_LINES,
} from './contract.js';
import { HttpError } from './standard/http.js';
import { costKrw, date, isStorable, MAX_COST_KRW, score, strictObject } from './validation.js';

// Length checks as refinements: zod 4's .min() and .max() also run after a type failure on anything with
// a length, such as an array, and would add a second message.
const minLength = (min: number) => (value: string) => value.length >= min;
const maxLength = (max: number) => (value: string) => value.length <= max;

const text = (label: string, max: number) =>
  z
    .string({
      error: (issue) =>
        issue.input === undefined ? `${label} is required` : `${label} must be text`,
    })
    .trim()
    .refine(minLength(1), `${label} is required`)
    .refine(maxLength(max), `${label} must be ${max} characters or fewer`)
    .refine(isStorable, `${label} contains a character that is not allowed`);

const details = (label: string, fields: z.ZodRawShape) =>
  strictObject(
    fields,
    `${label} details contain an unknown field`,
    () => `${label} details are not valid`,
  );

const criteria = (label: string, names: readonly { key: string; label: string }[]) =>
  strictObject(
    Object.fromEntries(names.map(({ key, label: name }) => [key, score(name).optional()])),
    `${label} ratings contain an unknown criterion`,
    () => `${label} ratings are not valid`,
  );

const reviewText = z
  .string({ error: 'Review must be text' })
  .transform((value) => value.replace(/\r\n?|[\u0085\u2028\u2029]/g, '\n').trim())
  .refine(
    (value) => value.split('\n').length <= MAX_REVIEW_LINES,
    `Review must be ${MAX_REVIEW_LINES} lines or fewer`,
  )
  .refine(
    (value) => value.length <= MAX_REVIEW_LENGTH,
    `Review must be ${MAX_REVIEW_LENGTH} characters or fewer`,
  )
  .refine(isStorable, 'Review contains a character that is not allowed');

// The user opens this link in a browser, so only web addresses may reach an href. The server only stores it.
const isWebLink = (value: string) => {
  if (!/^https?:\/\/\S+$/i.test(value) || !isStorable(value)) return false;
  return URL.canParse(value);
};

const linkMessage = 'Link must be an address that starts with http:// or https://';

const linkText = z
  .string({ error: linkMessage })
  .trim()
  .refine(maxLength(2000), 'Link must be 2000 characters or fewer')
  .refine((value) => value === '' || isWebLink(value), linkMessage);

// #215: a list of free names (tags or companions). Each name is trimmed, and a name that repeats an earlier one when
// letter case is ignored is dropped, so the first spelling stays. The limits apply after that.
const caseless = (name: string) => name.toLowerCase();

const nameList = (label: string, plural: string) =>
  z
    .array(
      z
        .string({ error: `${label} must be text` })
        .transform((value) => value.normalize('NFC').trim())
        .refine(minLength(1), `${label} cannot be empty`)
        .refine(
          maxLength(MAX_ITEM_NAME_LENGTH),
          `${label} must be ${MAX_ITEM_NAME_LENGTH} characters or fewer`,
        )
        .refine(isStorable, `${label} contains a character that is not allowed`),
      { error: `${plural} must be a list of names` },
    )
    .transform((names) =>
      names.filter(
        (name, index) => names.findIndex((other) => caseless(other) === caseless(name)) === index,
      ),
    )
    .refine(
      (names) => names.length <= MAX_ITEM_NAMES,
      `${plural} can have at most ${MAX_ITEM_NAMES} names`,
    );

export const tagList = nameList('Tag', 'Tags');
const companionList = nameList('Companion', 'Companions');

const year = (label: string) => {
  const message = `${label} must be a 4-digit year`;
  return z
    .number({ error: message })
    .refine((value) => Number.isInteger(value) && value >= 1000 && value <= 9999, message);
};

const detailField = (field: DetailField) =>
  field.type === 'year' ? year(field.label) : text(field.label, field.maxLength);

type CategorySchemas = {
  label: string;
  subtypes: readonly string[];
  details: z.ZodTypeAny;
  criteria: z.ZodTypeAny;
};

const categorySchemas = (rule: CategoryRule): CategorySchemas => ({
  label: rule.label,
  subtypes: rule.subtypes.map(({ value }) => value),
  details: details(
    rule.label,
    Object.fromEntries(rule.fields.map((field) => [field.key, detailField(field).optional()])),
  ),
  criteria: criteria(rule.label, rule.criteria),
});

// The schemas of each category, built from the shared table (shared/contract.ts).
const CATEGORIES = Object.fromEntries(
  CATEGORY_RULES.map((rule) => [rule.key, categorySchemas(rule)]),
) as Record<CategoryKey, CategorySchemas>;

const categoryMessage = 'The category is not valid';
const statusMessage = 'Status must be wishlist or done';

const status = z.enum(['wishlist', 'done'], { error: statusMessage });
const detailsRecord = z.record(z.string(), z.unknown(), {
  error: 'Category details are not valid',
});
const subRatingsRecord = z.record(z.string(), z.unknown(), {
  error: 'Ratings are not valid',
});

const itemShape = {
  category: z.enum(CATEGORY_KEYS, {
    error: categoryMessage,
  }),
  subtype: text('Subtype', 50).nullable().optional(),
  title: text('Title', MAX_ITEM_TITLE_LENGTH),
  status,
  costKrw: costKrw.nullable().optional(),
  plannedDate: date('Planned date').nullable().optional(),
  completedDate: date('Completed date').nullable().optional(),
  details: detailsRecord,
  rating: score('Overall rating').nullable().optional(),
  subRatings: subRatingsRecord,
  review: reviewText.nullable().optional(),
  link: linkText.nullable().optional(),
  tags: tagList,
  companions: companionList,
};

const itemObject = <Shape extends z.ZodRawShape>(shape: Shape) =>
  strictObject(shape, 'The request contains an unknown field', (input) =>
    input === undefined ? 'Request body is required' : 'Request body is not valid',
  );

export const itemFields = itemObject({
  ...itemShape,
  status: status.default('wishlist'),
  details: detailsRecord.default({}),
  subRatings: subRatingsRecord.default({}),
  tags: tagList.default([]),
  companions: companionList.default([]),
});

// No defaults here: zod 4 applies a default inside .optional(), so PATCH would overwrite fields it did not get.
export const itemPatch = itemObject(itemShape).partial();

// Rules across fields. PATCH runs them on the merged row, so a partial change cannot break them.
export function parseItem(input: unknown, today: string) {
  const item = itemFields.parse(input);
  const category = CATEGORIES[item.category];
  const subtype = item.subtype ?? null;
  const { subtypes } = category;
  if (subtypes.length === 0 && subtype !== null) {
    throw new HttpError(400, `${category.label} items cannot have a subtype`);
  }
  if (subtypes.length > 0 && (subtype === null || !subtypes.includes(subtype))) {
    throw new HttpError(400, `The subtype is not valid for ${category.label} items`);
  }
  const completedDate = item.completedDate ?? null;
  if (item.status === 'done' && completedDate === null) {
    throw new HttpError(400, 'Completed items need a completed date');
  }
  if (item.status === 'wishlist' && completedDate !== null) {
    throw new HttpError(400, 'Items that are not done cannot have a completed date');
  }
  if (completedDate !== null && completedDate > today) {
    throw new HttpError(400, 'Completed date cannot be after today');
  }
  const rating = item.rating ?? null;
  const subRatings = category.criteria.parse(item.subRatings) as Record<string, unknown>;
  if (item.status === 'wishlist' && (rating !== null || Object.keys(subRatings).length > 0)) {
    throw new HttpError(400, 'Items that are not done cannot have a rating');
  }
  const review = item.review || null;
  if (item.status === 'wishlist' && review !== null) {
    throw new HttpError(400, 'Items that are not done cannot have a review');
  }
  return {
    category: item.category,
    subtype,
    title: item.title,
    status: item.status,
    costKrw: item.costKrw ?? null,
    plannedDate: item.plannedDate ?? null,
    completedDate,
    details: category.details.parse(item.details),
    rating,
    subRatings,
    review,
    link: item.link || null,
    tags: item.tags,
    companions: item.companions,
  };
}

const queryCost = (label: string) => {
  const message = `${label} must be a whole number from 0 to ${MAX_COST_KRW}`;
  return z
    .string({ error: message })
    .refine((value) => /^\d{1,10}$/.test(value) && Number(value) <= MAX_COST_KRW, message)
    .transform(Number)
    .optional();
};

const queryDate = (label: string) => date(label).optional();

// #216: one tag or companion name, matched whole and without regard to letter case. Blank means no filter.
const queryName = (label: string) =>
  z
    .string({ error: `${label} filter must be a single value` })
    .transform((value) => value.normalize('NFC').trim())
    .refine(
      maxLength(MAX_ITEM_NAME_LENGTH),
      `${label} filter must be ${MAX_ITEM_NAME_LENGTH} characters or fewer`,
    )
    .refine(isStorable, `${label} filter contains a character that is not allowed`)
    .optional();

// #144: offset paging of the list (user decision 2026-11-23: limit 1-500, default 100).
export const DEFAULT_PAGE_SIZE = 100;
const MAX_PAGE_SIZE = 500;
const MAX_OFFSET = 1_000_000;

const queryWhole = (label: string, min: number, max: number) => {
  const message = `${label} must be a whole number from ${min} to ${max}`;
  return z
    .string({ error: message })
    .refine(
      (value) => /^\d{1,7}$/.test(value) && Number(value) >= min && Number(value) <= max,
      message,
    )
    .transform(Number)
    .optional();
};

export const listQuery = strictObject(
  {
    q: z
      .string({ error: 'Search term must be a single value' })
      .trim()
      .refine(maxLength(100), 'Search term must be 100 characters or fewer')
      .refine(isStorable, 'Search term contains a character that is not allowed')
      .optional(),
    category: z
      .enum(CATEGORY_KEYS, {
        error: categoryMessage,
      })
      .optional(),
    status: z.enum(['wishlist', 'done'], { error: statusMessage }).optional(),
    from: queryDate('Start date'),
    to: queryDate('End date'),
    costMin: queryCost('Minimum cost'),
    costMax: queryCost('Maximum cost'),
    tag: queryName('Tag'),
    companion: queryName('Companion'),
    sort: z
      .enum(
        [
          'title',
          'category',
          'status',
          'costKrw',
          'plannedDate',
          'completedDate',
          'rating',
          'createdAt',
        ],
        { error: 'Sort field is not valid' },
      )
      .default('createdAt'),
    order: z.enum(['asc', 'desc'], { error: 'Sort order is not valid' }).default('desc'),
    limit: queryWhole('Page size', 1, MAX_PAGE_SIZE),
    offset: queryWhole('Offset', 0, MAX_OFFSET),
  },
  'The search contains an unknown filter',
  () => 'Search filters are not valid',
);

export type ParsedItem = ReturnType<typeof parseItem>;
