import { useSyncExternalStore } from 'react';

import { toastWithUndo } from '../components/toasts/toasts';

// #339: a delete that can be undone. The row disappears at once and an "Undo" toast stays for a few seconds; the DELETE
// request goes out only when the toast ends without an undo, so Undo needs no server call. The pending keys live in one
// module-level store, so a list on another page (the essay list after the editor closed) hides the row too. A page
// closed during the few seconds keeps the row: the request never went out, so nothing is lost by accident.

let pending: ReadonlySet<string> = new Set();
const listeners = new Set<() => void>();

const change = (next: ReadonlySet<string>) => {
  pending = next;
  for (const listener of listeners) listener();
};
const add = (key: string) => change(new Set(pending).add(key));
const drop = (key: string) => {
  const next = new Set(pending);
  next.delete(key);
  change(next);
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** The keys of the rows whose delete waits for the toast to end. Use `pendingKey('quote', 5)` to build a key. */
export function usePendingDeletes(): ReadonlySet<string> {
  return useSyncExternalStore(
    subscribe,
    () => pending,
    () => pending,
  );
}

export const pendingKey = (kind: string, id: number | string) => `${kind}:${String(id)}`;

/**
 * Hides the row now and offers Undo. `run` sends the DELETE when the toast ends; if it fails the row comes back and
 * `onError` says why.
 */
export function deleteWithUndo({
  key,
  message,
  run,
  onError,
}: {
  key: string;
  message: string;
  run: () => Promise<unknown>;
  onError: (cause: unknown) => void;
}) {
  add(key);
  toastWithUndo({
    message,
    onUndo: () => drop(key),
    onExpire: () => {
      void run().then(
        () => drop(key),
        (cause: unknown) => {
          drop(key);
          onError(cause);
        },
      );
    },
  });
}
