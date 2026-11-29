// Shared types for the study terms. An id is kept once a user may have marked it, because learned_terms refers to it.
// Meanings are written for this app; do not copy them from an outside glossary.
export const TERM_DOMAINS = [
  { key: 'wine', label: 'Wine' },
  { key: 'whisky', label: 'Whisky' },
  { key: 'literature', label: 'Literature' },
  { key: 'movie', label: 'Movies' },
  { key: 'opera', label: 'Opera' },
  { key: 'musical', label: 'Musicals' },
] as const;

export type DomainKey = (typeof TERM_DOMAINS)[number]['key'];

export type StudyTerm = {
  // Never rename or remove an id: learned_terms rows refer to it (backend/test/term-ids.txt pins them).
  id: string;
  domain: DomainKey;
  // The group the term belongs to inside its domain, such as Grapes or Tasting.
  range: string;
  term: string;
  // The name in its original language, only when it differs from `term` (#147).
  original?: string;
  meaning: string;
};
