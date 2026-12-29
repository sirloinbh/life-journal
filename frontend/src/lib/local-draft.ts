// Unsent editor text kept in this browser (#432), so it survives a page change or a closed tab. A draft remembers the
// record it was started from: when the record on the server has moved on, the editor asks instead of overwriting it.

const PREFIX = 'journal-draft:';
/** The id of the user the kept text belongs to (#465). */
const OWNER_KEY = 'journal-draft-owner';

// Null without a sign-in: there is one user then, and the text names nobody.
let owner: string | null = null;
let closed = false;

/** Another tab may have signed in another user since: this page then neither reads nor adds text. */
const mine = () => !closed && (owner === null || localStorage.getItem(OWNER_KEY) === owner);

/** `version` is the record's `updatedAt`, or null while the server has no record. */
export type Versioned<T> = { value: T; version: string | null };
export type LocalDraft<T> = { value: T; base: Versioned<T> };

export function readDraft<T>(key: string): LocalDraft<T> | null {
  try {
    if (!mine()) return null;
    const stored = localStorage.getItem(PREFIX + key);
    const draft = stored ? (JSON.parse(stored) as LocalDraft<T> | null) : null;
    return draft?.value && draft.base?.value ? draft : null;
  } catch {
    // Storage is blocked or the entry is damaged: the editor starts from the server's record.
    return null;
  }
}

/** False when the browser refused it (storage blocked or full), or the text would land with another user. */
export function writeDraft<T>(key: string, draft: LocalDraft<T>): boolean {
  try {
    if (!mine()) return false;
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

/** After a restore every record is replaced, so no draft of an earlier record may come back; also for a sign-out. */
export function removeAllDrafts() {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(PREFIX)) localStorage.removeItem(key);
    }
  } catch {
    // See above.
  }
}

export function hasDrafts(): boolean {
  try {
    return Object.keys(localStorage).some((key) => key.startsWith(PREFIX));
  } catch {
    return false;
  }
}

/**
 * Names the signed-in user before anything reads a draft. Text of another user is removed, also when that session ended
 * without the sign-out button. Text without a name is from before #465, when only the owner could use the app: it stays.
 */
export function claimDrafts(userId: string) {
  owner = userId;
  closed = false;
  try {
    const previous = localStorage.getItem(OWNER_KEY);
    if (previous !== null && previous !== userId) removeAllDrafts();
    localStorage.setItem(OWNER_KEY, userId);
  } catch {
    // Storage is blocked: nothing is kept.
  }
}

/** For the sign-out: removes the kept text, and an editor that is still open cannot put it back. */
export function closeDrafts() {
  closed = true;
  removeAllDrafts();
  try {
    localStorage.removeItem(OWNER_KEY);
  } catch {
    // See above.
  }
}
