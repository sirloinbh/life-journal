import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';

import { allItemsKey, fetchAllItems, tablePagesKey } from '../item-pages';
import type { Item } from '../items';
import { useApiMutation } from '../lib/query';
import { useSettledError } from '../settled-error';

export function useItems() {
  const client = useQueryClient();
  // #144: the API answers pages; the bucket list groups every item, so it asks until the last page.
  const query = useQuery({
    queryKey: allItemsKey,
    queryFn: ({ signal }) => fetchAllItems(signal),
  });
  const loadError = useSettledError(query);
  // A new reload cancels one still on its way, so only the latest answer reaches the screen.
  const { refetch } = query;
  const reload = useCallback(async () => {
    await refetch();
  }, [refetch]);
  // Applies a change the server confirmed. The list stays right even if the next reload fails.
  const update = useCallback(
    (change: (current: Item[]) => Item[]) => {
      client.setQueryData<Item[]>(allItemsKey, (current) => current && change(current));
    },
    [client],
  );
  return { items: query.data ?? null, loadError, reload, update };
}

/**
 * One item write (#158): a new item (no id) or a change to one, and a delete. Each marks the table's cached pages stale,
 * so the table shows the change when it opens next, even within the cache time. The table is not on screen, so the
 * write does not wait for it. The bucket list itself takes the server's answer and reloads on its own.
 */
export function useItemWrites() {
  const invalidate = [tablePagesKey];
  const save = useApiMutation<Item, { id: number | null; fields: object }>(
    ({ id, fields }) => ({
      path: id === null ? '/api/items' : `/api/items/${id}`,
      method: id === null ? 'POST' : 'PATCH',
      body: fields,
    }),
    { invalidate },
  );
  const remove = useApiMutation<void, number>(
    (id) => ({ path: `/api/items/${id}`, method: 'DELETE' }),
    { invalidate },
  );
  return { save: save.mutateAsync, remove: remove.mutateAsync };
}
