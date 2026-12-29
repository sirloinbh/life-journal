import { useCallback, useEffect, useRef, useState } from 'react';

/** `saved`: nothing to send. `dirty`: changes wait for the timer. `saving`: a request is running. `failed`: the last try failed; the next change starts the timer again. */
type AutosaveStatus = 'saved' | 'dirty' | 'saving' | 'failed';

type Options<T> = {
  /** What the person has typed. */
  value: T;
  /** What the server last confirmed. The hook sends `value` when it differs from this. */
  saved: T;
  /** Sends `value`; a rejection marks the save as failed and goes to `onError`. */
  save: (value: T) => Promise<void>;
  /** Called with the reason when `save` rejects. */
  onError?: (cause: unknown) => void;
  /** Called once when the editor closes with unsent changes, so they are not lost. It cannot wait for an answer. */
  onLeave?: (value: T) => void;
  /** Quiet time after the last change before saving, in milliseconds. */
  delay?: number;
  /** While true nothing is sent, neither by the timer nor by `flush`. */
  paused?: boolean;
  /** Compares two values; the default compares their JSON. */
  equal?: (a: T, b: T) => boolean;
};

const sameJson = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

/**
 * Saves a draft a few seconds after the last change (#329). It never starts a second save while one runs: text typed
 * during a save stays unsaved and goes out in the next one. `flush` saves at once (the Save button) and never rejects;
 * `flushOrThrow` rejects when the text could not be saved, for a caller that acts on the result (#430). The unsent draft
 * goes to `onLeave` when the component unmounts.
 */
export function useAutosave<T>({
  value,
  saved,
  save,
  onError,
  onLeave,
  delay = 3000,
  paused = false,
  equal = sameJson,
}: Options<T>) {
  const dirty = !equal(value, saved);
  const [saving, setSaving] = useState(false);
  // The value whose save failed: a different value is a new draft, and the autosave tries again for it.
  const [failedFor, setFailedFor] = useState<{ value: T } | null>(null);
  const failed = failedFor !== null && equal(failedFor.value, value);
  // The latest values, read by the timer and by the cleanup, so neither needs the effect to restart for them.
  const latest = useRef({ value, dirty, save, onError, onLeave, saving, paused });
  latest.current = { value, dirty, save, onError, onLeave, saving, paused };

  // `equal` is read through the ref in `run`; it only decides `failed` here, during render.
  const flushOrThrow = useCallback(async () => {
    const current = latest.current;
    if (!current.dirty) return;
    if (current.saving || current.paused) throw new Error('The text is not saved yet');
    latest.current = { ...current, saving: true };
    setSaving(true);
    try {
      await current.save(current.value);
      setFailedFor(null);
    } catch (cause) {
      setFailedFor({ value: current.value });
      current.onError?.(cause);
      throw cause;
    } finally {
      setSaving(false);
    }
  }, []);
  // For the timer and the Save button: the reason of a failure went to `onError` and `status` already.
  const run = useCallback(() => flushOrThrow().catch(() => undefined), [flushOrThrow]);

  useEffect(() => {
    // A failed try is not repeated every few seconds on its own; the next change starts the timer again.
    if (!dirty || saving || failed || paused) return undefined;
    const timer = setTimeout(() => void run(), delay);
    return () => clearTimeout(timer);
  }, [dirty, value, saving, failed, paused, delay, run]);

  useEffect(
    () => () => {
      const { value: last, dirty: unsent, onLeave: leave } = latest.current;
      if (unsent) leave?.(last);
    },
    [],
  );

  const status: AutosaveStatus = saving ? 'saving' : failed ? 'failed' : dirty ? 'dirty' : 'saved';
  return { status, dirty, saving, flush: run, flushOrThrow };
}
