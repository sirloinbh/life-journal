import { useState } from 'react';

import type { LocalDraft, Versioned } from './local-draft';

type Options<T> = {
  /** The record as the query has it now. It may be an old cached copy that a refetch replaces later. */
  incoming: T;
  /** The record's `updatedAt`, or null when there is no record. Any change of it means another record. */
  version: string | null;
  equal: (a: T, b: T) => boolean;
  /** Text kept from an earlier visit; the editor starts from it instead of from the record. */
  restored?: LocalDraft<T> | null;
};

/**
 * The draft of an editor that follows its record (#432). When another version of the record arrives, an untouched draft
 * takes it over; a changed draft stays as it is and `newer` holds the other version until the person picks one.
 */
export function useSyncedDraft<T>({ incoming, version, equal, restored }: Options<T>) {
  const [base, setBase] = useState<Versioned<T>>(
    () => restored?.base ?? { value: incoming, version },
  );
  const [draft, setDraft] = useState<T>(() => restored?.value ?? incoming);
  const [newer, setNewer] = useState<Versioned<T> | null>(null);
  // The last version looked at. Comparing with it, not with `base`, matters after a save: `base` is then ahead of the
  // record for one render, and that older record must not count as news.
  const [seen, setSeen] = useState(base.version);

  if (version !== seen) {
    setSeen(version);
    const arrived = { value: incoming, version };
    const clean = equal(draft, base.value);
    // The text this editor started from may have been sent when the page was left: its arrival is no news (#430).
    const own = restored ? equal(incoming, restored.value) : false;
    if (version === base.version) {
      setNewer(null);
    } else if (clean || own || equal(incoming, base.value) || equal(incoming, draft)) {
      setBase(arrived);
      setNewer(null);
      if (clean) setDraft(incoming);
    } else {
      setNewer(arrived);
    }
  }

  return {
    draft,
    setDraft,
    /** What the server holds, as far as this editor knows. */
    base,
    newer,
    /** The server confirmed this value (a save or a delete). */
    confirm: (value: T, confirmed: string | null) => {
      setBase({ value, version: confirmed });
      setNewer(null);
    },
    /** Drops the typed text for the newer record. */
    takeNewer: () => {
      if (!newer) return;
      setBase(newer);
      setDraft(newer.value);
      setNewer(null);
    },
    /** Keeps the typed text; the next save replaces the newer record. */
    keepDraft: () => {
      if (!newer) return;
      setBase(newer);
      setNewer(null);
    },
  };
}
