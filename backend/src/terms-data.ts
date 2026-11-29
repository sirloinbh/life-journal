// The terms to study, one data file per domain in backend/src/terms-data/ (#264). An id is kept once a
// user may have marked it, because learned_terms refers to it. Meanings are written for this app; do
// not copy them from an outside glossary. To add terms, edit only that domain's file.
import { LITERATURE_TERMS } from './terms-data/literature.js';
import { MOVIE_TERMS } from './terms-data/movie.js';
import { MUSICAL_TERMS } from './terms-data/musical.js';
import { OPERA_TERMS } from './terms-data/opera.js';
import type { StudyTerm } from './terms-data/types.js';
import { WHISKY_TERMS } from './terms-data/whisky.js';
import { WINE_TERMS } from './terms-data/wine.js';

export type { StudyTerm } from './terms-data/types.js';
export { TERM_DOMAINS } from './terms-data/types.js';

// The order of TERM_DOMAINS: it is the order of the list on the screen.
export const TERMS: readonly Readonly<StudyTerm>[] = [
  ...WINE_TERMS,
  ...WHISKY_TERMS,
  ...LITERATURE_TERMS,
  ...MOVIE_TERMS,
  ...OPERA_TERMS,
  ...MUSICAL_TERMS,
];
