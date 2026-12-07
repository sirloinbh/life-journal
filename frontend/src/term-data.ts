// The study terms reach the screen as one lazy chunk per domain (#327): the text never changes at runtime, so
// the browser caches it, and the API only answers which ids are learned. The data is in shared/terms/.
import type { StudyTerm } from '../../shared/terms/types';
import { TERM_DOMAINS } from '../../shared/terms/types';

export { TERM_DOMAINS };
export type { StudyTerm };

const loaders: Record<(typeof TERM_DOMAINS)[number]['key'], () => Promise<readonly StudyTerm[]>> = {
  wine: () => import('../../shared/terms/wine').then((module) => module.WINE_TERMS),
  whisky: () => import('../../shared/terms/whisky').then((module) => module.WHISKY_TERMS),
  literature: () =>
    import('../../shared/terms/literature').then((module) => module.LITERATURE_TERMS),
  movie: () => import('../../shared/terms/movie').then((module) => module.MOVIE_TERMS),
  opera: () => import('../../shared/terms/opera').then((module) => module.OPERA_TERMS),
  musical: () => import('../../shared/terms/musical').then((module) => module.MUSICAL_TERMS),
};

/** The terms of one domain; the chunk is fetched when this is first called. */
export function loadDomainTerms(key: string): Promise<readonly StudyTerm[]> {
  const load = (loaders as Record<string, (() => Promise<readonly StudyTerm[]>) | undefined>)[key];
  return load ? load() : Promise.resolve([]);
}
