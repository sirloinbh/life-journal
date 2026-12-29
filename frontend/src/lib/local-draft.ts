// Unsent editor text kept in this browser (#432), so it survives a page change or a closed tab. A draft remembers the
// record it was started from: when the record on the server has moved on, the editor asks instead of overwriting it.

const PREFIX = 'journal-draft:';

/** `version` is the record's `updatedAt`, or null while the server has no record. */
export type Versioned<T> = { value: T; version: string | null };
export type LocalDraft<T> = { value: T; base: Versioned<T> };

export function readDraft<T>(key: string): LocalDraft<T> | null {
  try {
    const stored = localStorage.getItem(PREFIX + key);
    const draft = stored ? (JSON.parse(stored) as LocalDraft<T> | null) : null;
    return draft?.value && draft.base?.value ? draft : null;
  } catch {
    // Storage is blocked or the entry is damaged: the editor starts from the server's record.
    return null;
  }
}

/** False when the browser refused it (storage blocked or full). */
export function writeDraft<T>(key: string, draft: LocalDraft<T>): boolean {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}

export function removeDraft(key: string) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch {
    // Nothing is stored when storage is blocked.
  }
}

/** After a restore every record is replaced, so no draft of an earlier record may come back. */
export function removeAllDrafts() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    // See above.
  }
}
