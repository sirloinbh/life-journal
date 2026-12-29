import { type MouseEvent, useRef } from 'react';

import { Badge } from '../components/ui/badge';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { ConfirmDialog } from '../components/ui/confirm-dialog';
import {
  type Category,
  type Item,
  itemSummary,
  logWords,
  ratingSummary,
  reviewPreview,
} from '../items';
import { AttachedRecords } from './attached-records';

export function ItemCard({
  item,
  category,
  onEdit,
  onRate,
  onReview,
  onComplete,
  onQuotes,
  onLogs,
  onPhotos,
  onReopen,
  onDelete,
}: {
  item: Item;
  category: Category;
  onEdit: (event: MouseEvent<HTMLButtonElement>) => void;
  onQuotes: (event: MouseEvent<HTMLButtonElement>) => void;
  onLogs: (event: MouseEvent<HTMLButtonElement>) => void;
  onPhotos: (event: MouseEvent<HTMLButtonElement>) => void;
  onRate: (event: MouseEvent<HTMLButtonElement>) => void;
  onReview: (event: MouseEvent<HTMLButtonElement>) => void;
  onComplete: (event: MouseEvent<HTMLButtonElement>) => void;
  onReopen: () => Promise<void>;
  /** Hides the item and returns the element that takes the focus, because this card goes away. */
  onDelete: () => HTMLElement | null;
}) {
  const subtype = category.subtypes.find(({ value }) => value === item.subtype);
  const summary = itemSummary(item, category);
  const ratings = ratingSummary(item, category);
  const preview = item.review ? reviewPreview(item.review) : null;
  const names = item.tags.length > 0 || item.companions.length > 0;
  const openLink = `Open ${category.linkLabel === 'Link' ? 'link' : category.linkLabel}`;
  const logs = logWords(item.category);
  // Empty until the delete is confirmed: after Cancel the focus goes back to the Delete button.
  const focusAfterDelete = useRef<HTMLElement | null>(null);
  return (
    <Card>
      <CardHeader>
        <CardTitle asHeading="h2" className="flex flex-wrap items-center gap-2">
          <span className="min-w-0 wrap-anywhere">{item.title}</span>
          {subtype ? <Badge variant="outline">{subtype.label}</Badge> : null}
          <Badge variant={item.status === 'done' ? 'success' : 'secondary'}>
            {item.status === 'done' ? 'Done' : 'Want to do'}
          </Badge>
          {item.rating !== null ? <Badge variant="outline">Rating {item.rating}</Badge> : null}
        </CardTitle>
      </CardHeader>
      {summary.length > 0 || ratings || preview || item.link || names ? (
        <CardContent className="flex flex-col gap-1 text-body-sm wrap-anywhere text-muted-foreground">
          {summary.length > 0 ? <p>{summary.join(' · ')}</p> : null}
          {item.tags.length > 0 ? (
            <ul aria-label={`Tags of ${item.title}`} className="flex flex-wrap gap-1">
              {item.tags.map((tag) => (
                <li key={tag}>
                  <Badge variant="outline" className="max-w-full whitespace-normal">
                    {tag}
                  </Badge>
                </li>
              ))}
            </ul>
          ) : null}
          {item.companions.length > 0 ? <p>With {item.companions.join(', ')}</p> : null}
          {ratings ? <p>{ratings}</p> : null}
          {preview ? <p className="truncate">{preview}</p> : null}
          {item.link ? (
            <p>
              <a
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${openLink} for ${item.title}`}
                className="text-primary underline underline-offset-4"
              >
                {openLink}
              </a>
            </p>
          ) : null}
        </CardContent>
      ) : null}
      <CardFooter className="flex flex-wrap gap-2">
        {item.status === 'done' ? (
          <>
            <Button size="sm" variant="outline" aria-label={`Rate ${item.title}`} onClick={onRate}>
              Rate
            </Button>
            <Button
              size="sm"
              variant="outline"
              aria-label={`Review ${item.title}`}
              onClick={onReview}
            >
              Review
            </Button>
            <ConfirmDialog
              title="Mark as not done?"
              description="The status goes back to want to do, and the completed date, rating, and review are cleared."
              confirmLabel="Mark as not done"
              cancelLabel="Close"
              destructive={false}
              onConfirm={onReopen}
              trigger={
                <Button size="sm" variant="outline" aria-label={`Mark ${item.title} as not done`}>
                  Mark as not done
                </Button>
              }
            />
          </>
        ) : (
          <Button
            size="sm"
            variant="outline"
            aria-label={`Mark ${item.title} as done`}
            onClick={onComplete}
          >
            Mark as done
          </Button>
        )}
        {/* #217: quotes and highlights of books. */}
        {item.category === 'reading' ? (
          <Button
            size="sm"
            variant="outline"
            aria-label={`Quotes of ${item.title}`}
            onClick={onQuotes}
          >
            Quotes
          </Button>
        ) : null}
        {/* #214: repeated tastings and visits. */}
        {logs ? (
          <Button
            size="sm"
            variant="outline"
            aria-label={`${logs.many} of ${item.title}`}
            onClick={onLogs}
          >
            {logs.many}
          </Button>
        ) : null}
        {/* #29: photos of the item, kept in S3. */}
        <Button
          size="sm"
          variant="outline"
          aria-label={`Photos of ${item.title}`}
          onClick={onPhotos}
        >
          Photos
        </Button>
        <Button size="sm" variant="outline" aria-label={`Edit ${item.title}`} onClick={onEdit}>
          Edit
        </Button>
        <ConfirmDialog
          title="Delete this item?"
          description={
            <span className="wrap-anywhere">
              This deletes {item.title}.{' '}
              <span aria-live="polite">
                <AttachedRecords item={item} />
              </span>
            </span>
          }
          returnFocusRef={focusAfterDelete}
          onConfirm={() => {
            focusAfterDelete.current = onDelete();
          }}
          trigger={
            <Button size="sm" variant="outline" aria-label={`Delete ${item.title}`}>
              Delete
            </Button>
          }
        />
      </CardFooter>
    </Card>
  );
}
