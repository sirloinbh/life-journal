// The terms to study, one data file per domain in shared/terms/ (#264, #327). An id is kept once a
// user may have marked it, because learned_terms refers to it. Meanings are written for this app; do
// not copy them from an outside glossary. To add terms, edit only that domain's file.
import { LITERATURE_TERMS } from './literature.js';
import { MOVIE_TERMS } from './movie.js';
import { MUSICAL_TERMS } from './musical.js';
import { OPERA_TERMS } from './opera.js';
import type { StudyTerm } from './types.js';
import { WHISKY_TERMS } from './whisky.js';
import { WINE_TERMS } from './wine.js';

export type { StudyTerm } from './types.js';
export { TERM_DOMAINS } from './types.js';

// The order of TERM_DOMAINS: it is the order of the list on the screen.
export const TERMS: readonly Readonly<StudyTerm>[] = [
  ...WINE_TERMS,
  ...WHISKY_TERMS,
  ...LITERATURE_TERMS,
  ...MOVIE_TERMS,
  ...OPERA_TERMS,
  ...MUSICAL_TERMS,
];
