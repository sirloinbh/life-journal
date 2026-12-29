import { logsKey, logsPath, photosKey, quotesKey, quotesPath } from '../item-keys';
import { photosPath } from '../item-photos-data';
import { type Item, logWords } from '../items';
import { useApiQuery } from '../lib/query';

const inWords = (parts: string[]) =>
  parts.length < 2 ? parts.join('') : `${parts.slice(0, -1).join(', ')} and ${parts.at(-1) ?? ''}`;

/**
 * What goes away with an item (#440): the counts of its quotes, tastings or visits, and photos. It asks for them when
 * the delete dialog opens, through the same keys as the item panel.
 */
export function AttachedRecords({ item }: { item: Item }) {
  const reading = item.category === 'reading';
  const words = logWords(item.category);
  const quotes = useApiQuery<{ quotes: unknown[] }>(quotesKey(item.id), quotesPath(item.id), {
    enabled: reading,
  });
  const logs = useApiQuery<{ logs: unknown[] }>(logsKey(item.id), logsPath(item.id), {
    enabled: Boolean(words),
  });
  const photos = useApiQuery<{ photos: unknown[] }>(photosKey(item.id), photosPath(item.id));

  const kinds = [
    ...(reading
      ? [{ one: 'quote', many: 'quotes', query: quotes, count: quotes.data?.quotes.length }]
      : []),
    ...(words
      ? [
          {
            one: words.one.toLowerCase(),
            many: words.many.toLowerCase(),
            query: logs,
            count: logs.data?.logs.length,
          },
        ]
      : []),
    { one: 'photo', many: 'photos', query: photos, count: photos.data?.photos.length },
  ];
  const all = inWords(kinds.map(({ many }) => many));
  const counted = kinds.filter(({ count }) => count !== 0);

  if (kinds.some(({ query }) => query.isError)) {
    return `Its ${all} are deleted too. How many there are could not be checked.`;
  }
  if (kinds.some(({ count }) => count === undefined)) return `Counting its ${all}…`;
  if (counted.length === 0) return `It has no ${all.replace(' and ', ' or ')}.`;
  return `Deleted with it: ${inWords(
    counted.map(({ one, many, count }) => `${String(count)} ${count === 1 ? one : many}`),
  )}.`;
}
