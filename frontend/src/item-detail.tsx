import { Tabs } from 'radix-ui';

import { Badge } from './components/ui/badge';
import { logsKey, logsPath, photosKey, quotesKey, quotesPath } from './item-keys';
import { ItemLogs } from './item-logs';
import { ItemPhotos } from './item-photos';
import { photosPath } from './item-photos-data';
import { ItemQuotes } from './item-quotes';
import { type Category, type Item, itemSummary, logWords, ratingSummary } from './items';
import { useApiQuery } from './lib/query';
import { cn } from './lib/utils';

export type DetailTab = 'info' | 'quotes' | 'logs' | 'photos';

const trigger =
  'inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 border-b-2 border-transparent px-3 text-body-sm font-medium whitespace-nowrap text-muted-foreground data-[state=active]:border-primary data-[state=active]:text-foreground';

// The count shown on a tab. A tab whose list has not loaded yet shows no number rather than a wrong one.
function Count({ value }: { value: number | undefined }) {
  if (value === undefined) return null;
  return (
    <Badge variant="secondary" aria-label={`${value} in total`}>
      {value}
    </Badge>
  );
}

function Info({ item, category }: { item: Item; category: Category }) {
  const summary = itemSummary(item, category);
  const ratings = ratingSummary(item, category);
  return (
    <div className="flex flex-col gap-3 text-body-sm wrap-anywhere">
      {summary.length > 0 ? (
        <p>{summary.join(' · ')}</p>
      ) : (
        <p className="text-muted-foreground">No details yet.</p>
      )}
      {item.tags.length > 0 ? (
        <ul aria-label={`Tags of ${item.title}`} className="flex flex-wrap gap-1">
          {item.tags.map((tag) => (
            <li key={tag}>
              <Badge variant="outline">{tag}</Badge>
            </li>
          ))}
        </ul>
      ) : null}
      {item.companions.length > 0 ? <p>With {item.companions.join(', ')}</p> : null}
      {ratings ? <p>{ratings}</p> : null}
      {item.review ? <p className="whitespace-pre-line">{item.review}</p> : null}
      {item.link ? (
        <p>
          <a
            href={item.link}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary underline underline-offset-4"
          >
            {category.linkLabel}
          </a>
        </p>
      ) : null}
    </div>
  );
}

/**
 * Everything about one item in one panel with Info, Quotes (books), Tastings or visits, and Photos tabs, each with
 * its count (#335). The lists load once and are shared with the tab bodies through the same query keys.
 */
export function ItemDetail({
  item,
  category,
  tab,
  onTabChange,
}: {
  item: Item;
  category: Category;
  tab: DetailTab;
  onTabChange: (tab: DetailTab) => void;
}) {
  const words = logWords(item.category);
  const quotes = useApiQuery<{ quotes: unknown[] }>(quotesKey(item.id), quotesPath(item.id), {
    enabled: item.category === 'reading',
  });
  const logs = useApiQuery<{ logs: unknown[] }>(logsKey(item.id), logsPath(item.id), {
    enabled: Boolean(words),
  });
  const photos = useApiQuery<{ photos: unknown[] }>(photosKey(item.id), photosPath(item.id));
  return (
    // Manual: a change can be refused over typed input (#444), and the focus that then returns to the tab must not ask again.
    <Tabs.Root
      value={tab}
      onValueChange={(next) => onTabChange(next as DetailTab)}
      activationMode="manual"
    >
      <Tabs.List aria-label="About this item" className="mb-4 flex overflow-x-auto border-b">
        <Tabs.Trigger value="info" className={trigger}>
          Info
        </Tabs.Trigger>
        {item.category === 'reading' ? (
          <Tabs.Trigger value="quotes" className={trigger}>
            Quotes <Count value={quotes.data?.quotes.length} />
          </Tabs.Trigger>
        ) : null}
        {words ? (
          <Tabs.Trigger value="logs" className={trigger}>
            {words.many} <Count value={logs.data?.logs.length} />
          </Tabs.Trigger>
        ) : null}
        <Tabs.Trigger value="photos" className={cn(trigger)}>
          Photos <Count value={photos.data?.photos.length} />
        </Tabs.Trigger>
      </Tabs.List>
      <Tabs.Content value="info">
        <Info item={item} category={category} />
      </Tabs.Content>
      <Tabs.Content value="quotes">
        <ItemQuotes item={item} />
      </Tabs.Content>
      <Tabs.Content value="logs">
        <ItemLogs item={item} />
      </Tabs.Content>
      <Tabs.Content value="photos">
        <ItemPhotos item={item} />
      </Tabs.Content>
    </Tabs.Root>
  );
}
