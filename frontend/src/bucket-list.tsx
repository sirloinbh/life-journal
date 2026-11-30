import { useQuery, useQueryClient } from '@tanstack/react-query';
import type { FormEvent, MouseEvent } from 'react';
import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router';

import { CategoryTabs } from './category-tabs';
import { Badge } from './components/ui/badge';
import { Button } from './components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './components/ui/card';
import { ConfirmDialog } from './components/ui/confirm-dialog';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './components/ui/dialog';
import { EmptyState } from './components/ui/empty-state';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Notice } from './components/ui/notice';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from './components/ui/select';
import { Spinner } from './components/ui/spinner';
import { Textarea } from './components/ui/textarea';
import { ItemLogs } from './item-logs';
import { ItemNamesField } from './item-names-field';
import { allItemsKey, fetchAllItems, tablePagesKey } from './item-pages';
import { ItemPhotos } from './item-photos';
import { ItemQuotes } from './item-quotes';
import {
  categories,
  type Category,
  type Item,
  itemAnchor,
  itemCount,
  itemFields,
  itemSummary,
  logWords,
  MAX_REVIEW_LENGTH,
  MAX_REVIEW_LINES,
  measureReview,
  ratingFields,
  ratingSummary,
  reviewPreview,
  reviewProblem,
  usedNames,
} from './items';
import { ItemsExcel } from './items-excel';
import { RequestError } from './lib/api';
import { serviceToday } from './lib/format';
import { useApiMutation } from './lib/query';
import { useNotice } from './lib/use-notice';
import { LoadFailed } from './load-failed';
import { ScoreField } from './score-field';
import { useSettledError } from './settled-error';

type SaveItem = (id: number | null, fields: object, done: string) => Promise<void>;

/** Tags and companions already used on any item, offered on the item form (#215). */
type NameSuggestions = { tags: string[]; companions: string[] };

function useItems() {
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
function useItemWrites() {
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

function Field({
  id,
  label,
  ...props
}: { id: string; label: string } & React.ComponentProps<typeof Input>) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} {...props} />
    </div>
  );
}

function FormButtons({ pending, submitLabel }: { pending: boolean; submitLabel: string }) {
  return (
    <DialogFooter>
      <DialogClose asChild>
        <Button type="button" variant="outline" disabled={pending}>
          Cancel
        </Button>
      </DialogClose>
      <Button type="submit" disabled={pending} aria-busy={pending || undefined}>
        {pending ? <Spinner size="sm" label="Saving" /> : null}
        {submitLabel}
      </Button>
    </DialogFooter>
  );
}

function ItemForm({
  category,
  item,
  pending,
  save,
  suggestions,
}: {
  category: Category;
  item: Item | null;
  pending: boolean;
  save: SaveItem;
  suggestions: NameSuggestions;
}) {
  const id = useId();
  const { notice, error } = useNotice();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fields = itemFields(category, form);
    try {
      if (item === null) {
        await save(null, { category: category.key, ...fields }, 'Saved');
      } else {
        const completedDate = form.get('completedDate') || null;
        const body = item.status === 'done' ? { ...fields, completedDate } : fields;
        await save(item.id, body, 'Saved');
      }
    } catch (cause) {
      error(cause);
    }
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
      <Field
        id={`${id}-title`}
        label="Title"
        name="title"
        defaultValue={item?.title}
        autoComplete="off"
      />
      {category.subtypes.length > 0 ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-subtype`}>Subtype</Label>
          <Select name="subtype" defaultValue={item?.subtype ?? undefined}>
            <SelectTrigger id={`${id}-subtype`} className="w-full">
              <SelectValue placeholder="Choose one" />
            </SelectTrigger>
            <SelectContent>
              {category.subtypes.map(({ value, label }) => (
                <SelectItem key={value} value={value}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
      {category.fields.map(({ key, label, numeric }) => (
        <Field
          key={key}
          id={`${id}-${key}`}
          label={`${label} (optional)`}
          name={`details.${key}`}
          defaultValue={item?.details[key]}
          inputMode={numeric ? 'numeric' : undefined}
          autoComplete="off"
        />
      ))}
      <Field
        id={`${id}-cost`}
        label="Cost (KRW, optional)"
        name="costKrw"
        defaultValue={item?.costKrw ?? undefined}
        inputMode="numeric"
        autoComplete="off"
      />
      <Field
        id={`${id}-planned`}
        label="Planned date (optional)"
        name="plannedDate"
        type="date"
        defaultValue={item?.plannedDate ?? undefined}
      />
      <Field
        id={`${id}-link`}
        label={`${category.linkLabel} (optional)`}
        name="link"
        defaultValue={item?.link ?? undefined}
        inputMode="url"
        autoComplete="off"
      />
      <ItemNamesField
        id={`${id}-tags`}
        label="Tags (optional)"
        name="tags"
        noun="tag"
        initial={item?.tags ?? []}
        suggestions={suggestions.tags}
      />
      <ItemNamesField
        id={`${id}-companions`}
        label="Companions (optional)"
        name="companions"
        noun="companion"
        initial={item?.companions ?? []}
        suggestions={suggestions.companions}
      />
      {item?.status === 'done' ? (
        <Field
          id={`${id}-completed`}
          label="Completed date"
          name="completedDate"
          type="date"
          defaultValue={item.completedDate ?? undefined}
        />
      ) : null}
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Save" />
    </form>
  );
}

function CompleteForm({ item, pending, save }: { item: Item; pending: boolean; save: SaveItem }) {
  const id = useId();
  const { notice, error } = useNotice();
  const [today] = useState(serviceToday);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const completedDate = new FormData(event.currentTarget).get('completedDate') || null;
    try {
      await save(item.id, { status: 'done', completedDate }, `Marked ${item.title} as done`);
    } catch (cause) {
      error(cause);
    }
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
      <Field id={id} label="Completed date" name="completedDate" type="date" defaultValue={today} />
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Mark as done" />
    </form>
  );
}

function RatingForm({
  category,
  item,
  pending,
  save,
}: {
  category: Category;
  item: Item;
  pending: boolean;
  save: SaveItem;
}) {
  const id = useId();
  const { notice, error } = useNotice();

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fields = ratingFields(category, new FormData(event.currentTarget));
    try {
      await save(item.id, fields, 'Saved the rating');
    } catch (cause) {
      error(cause);
    }
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
      <ScoreField id={`${id}-rating`} label="Overall rating" name="rating" value={item.rating} />
      {category.criteria.map(({ key, label }) => (
        <ScoreField
          key={key}
          id={`${id}-${key}`}
          label={label}
          name={`sub.${key}`}
          value={item.subRatings[key]}
        />
      ))}
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Save" />
    </form>
  );
}

function ReviewForm({ item, pending, save }: { item: Item; pending: boolean; save: SaveItem }) {
  const id = useId();
  const { notice, error, clear } = useNotice();
  const [text, setText] = useState(item.review ?? '');
  const measured = measureReview(text);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const problem = reviewProblem(measured);
    if (problem) {
      error(problem);
      return;
    }
    try {
      await save(item.id, { review: measured.review || null }, 'Saved the review');
    } catch (cause) {
      error(cause);
    }
  };

  return (
    <form noValidate className="flex flex-col gap-4" onSubmit={(event) => void submit(event)}>
      <div className="flex flex-col gap-2">
        <Label htmlFor={id}>Review</Label>
        <Textarea
          id={id}
          name="review"
          rows={MAX_REVIEW_LINES}
          value={text}
          onChange={(event) => {
            setText(event.target.value);
            clear();
          }}
          aria-describedby={`${id}-size`}
        />
        <p id={`${id}-size`} className="text-caption text-muted-foreground">
          {measured.lines}/{MAX_REVIEW_LINES} lines · {measured.length}/{MAX_REVIEW_LENGTH}{' '}
          characters
        </p>
      </div>
      <Notice notice={notice} />
      <FormButtons pending={pending} submitLabel="Save" />
    </form>
  );
}

function ItemCard({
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
  onDelete: () => Promise<void>;
}) {
  const subtype = category.subtypes.find(({ value }) => value === item.subtype);
  const summary = itemSummary(item, category);
  const ratings = ratingSummary(item, category);
  const preview = item.review ? reviewPreview(item.review) : null;
  const names = item.tags.length > 0 || item.companions.length > 0;
  const openLink = `Open ${category.linkLabel === 'Link' ? 'link' : category.linkLabel}`;
  const logs = logWords(item.category);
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
          description={<span className="wrap-anywhere">This deletes {item.title}.</span>}
          onConfirm={onDelete}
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

type FormModal =
  | { kind: 'new' }
  | { kind: 'edit'; item: Item }
  | { kind: 'complete'; item: Item }
  | { kind: 'rate'; item: Item }
  | { kind: 'review'; item: Item }
  | { kind: 'quotes'; item: Item }
  | { kind: 'logs'; item: Item }
  | { kind: 'photos'; item: Item };

const FORM_TITLES = {
  new: 'Add item',
  edit: 'Edit item',
  complete: 'Mark as done',
  rate: 'Rating',
  review: 'Review',
  quotes: 'Quotes',
  logs: 'Tastings and visits',
  photos: 'Photos',
};

/**
 * A link such as `#item-12` from the items table scrolls to that item and focuses it once. Later
 * reloads do not move the focus again; a new link with another item does. Returns the linked
 * element id, so the item stays marked while the address points to it.
 */
function useLinkedItem() {
  const { hash } = useLocation();
  const handled = useRef('');
  // Anchors are plain `item-<id>`, so the hash is used as is: decoding could throw on `#%`.
  const linked = hash.slice(1);
  useEffect(() => {
    if (!linked || hash === handled.current) return;
    const target = document.getElementById(linked);
    if (!target) return;
    handled.current = hash;
    target.scrollIntoView({ block: 'center' });
    target.focus({ preventScroll: true });
  });
  return linked;
}

function CategoryItems({
  category,
  items,
  reload,
  update,
}: {
  category: Category;
  items: Item[];
  reload: () => Promise<void>;
  update: (change: (current: Item[]) => Item[]) => void;
}) {
  const { notice, status, error } = useNotice();
  const writes = useItemWrites();
  // The last form stays in `modal` after closing, so the closing animation keeps its content.
  const [modal, setModal] = useState<FormModal>({ kind: 'new' });
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const shown = items.filter((item) => item.category === category.key);
  const suggestions = useMemo(
    () => ({ tags: usedNames(items, 'tags'), companions: usedNames(items, 'companions') }),
    [items],
  );
  const linked = useLinkedItem();
  // A closing form is still on screen during its animation and must not submit again.
  const pending = saving || !formOpen;

  const openForm = (next: FormModal, event: MouseEvent<HTMLButtonElement>) => {
    opener.current = event.currentTarget;
    setModal(next);
    setFormOpen(true);
  };

  const keepSaved = (saved: Item) => {
    update((current) =>
      current.some(({ id }) => id === saved.id)
        ? current.map((item) => (item.id === saved.id ? saved : item))
        : [saved, ...current],
    );
  };

  const save: SaveItem = async (id, fields, done) => {
    setSaving(true);
    try {
      const saved = await writes.save({ id, fields });
      keepSaved(saved);
      // The list already shows the saved item, so the form closes without waiting for a full reload.
      void reload();
      status(done);
      setFormOpen(false);
    } catch (cause) {
      if (cause instanceof RequestError && cause.status === 404) void reload();
      throw cause;
    } finally {
      setSaving(false);
    }
  };

  // Failures close the dialog and show on the page; the list is reloaded in case the item is gone.
  // The change already shows, so the dialog does not wait for the reload.
  const changeFromDialog = async (change: () => Promise<unknown>, done: string) => {
    try {
      await change();
      status(done);
    } catch (cause) {
      error(cause);
    }
    void reload();
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-body-sm text-muted-foreground">{itemCount(shown.length)}</p>
        <Button ref={addButton} onClick={(event) => openForm({ kind: 'new' }, event)}>
          Add item
        </Button>
      </div>
      <Notice notice={notice} className="wrap-anywhere" />
      {shown.length === 0 ? (
        <EmptyState
          title={`No ${category.label} items`}
          description="Use the Add item button to add the first one."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {shown.map((item) => (
            <li
              key={item.id}
              id={itemAnchor(item.id)}
              tabIndex={-1}
              aria-current={linked === itemAnchor(item.id) || undefined}
              className="rounded-xl outline-none aria-[current=true]:ring-[3px] aria-[current=true]:ring-ring/50"
            >
              <ItemCard
                item={item}
                category={category}
                onEdit={(event) => openForm({ kind: 'edit', item }, event)}
                onRate={(event) => openForm({ kind: 'rate', item }, event)}
                onReview={(event) => openForm({ kind: 'review', item }, event)}
                onComplete={(event) => openForm({ kind: 'complete', item }, event)}
                onQuotes={(event) => openForm({ kind: 'quotes', item }, event)}
                onLogs={(event) => openForm({ kind: 'logs', item }, event)}
                onPhotos={(event) => openForm({ kind: 'photos', item }, event)}
                onReopen={() =>
                  changeFromDialog(async () => {
                    keepSaved(
                      await writes.save({
                        id: item.id,
                        fields: {
                          status: 'wishlist',
                          completedDate: null,
                          rating: null,
                          subRatings: {},
                          review: null,
                        },
                      }),
                    );
                  }, 'Marked as not done')
                }
                onDelete={() =>
                  changeFromDialog(async () => {
                    await writes.remove(item.id);
                    update((current) => current.filter(({ id }) => id !== item.id));
                  }, 'Deleted')
                }
              />
            </li>
          ))}
        </ul>
      )}
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!open && !saving) setFormOpen(false);
        }}
      >
        <DialogContent
          onCloseAutoFocus={(event) => {
            // These dialogs have no trigger for Radix to return to. A marked-done item has lost its button.
            event.preventDefault();
            (opener.current?.isConnected ? opener.current : addButton.current)?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>
              {(modal.kind === 'logs' ? logWords(modal.item.category)?.many : null) ??
                FORM_TITLES[modal.kind]}
            </DialogTitle>
            <DialogDescription className="wrap-anywhere">
              {modal.kind === 'new' ? category.label : modal.item.title}
            </DialogDescription>
          </DialogHeader>
          {modal.kind === 'quotes' ? (
            <ItemQuotes key={modal.item.id} item={modal.item} />
          ) : modal.kind === 'logs' ? (
            <ItemLogs key={modal.item.id} item={modal.item} />
          ) : modal.kind === 'photos' ? (
            <ItemPhotos key={modal.item.id} item={modal.item} />
          ) : modal.kind === 'complete' ? (
            <CompleteForm item={modal.item} pending={pending} save={save} />
          ) : modal.kind === 'review' ? (
            <ReviewForm key={modal.item.id} item={modal.item} pending={pending} save={save} />
          ) : modal.kind === 'rate' ? (
            <RatingForm
              key={modal.item.id}
              category={category}
              item={modal.item}
              pending={pending}
              save={save}
            />
          ) : (
            <ItemForm
              key={modal.kind === 'edit' ? modal.item.id : 'new'}
              category={category}
              item={modal.kind === 'edit' ? modal.item : null}
              pending={pending}
              save={save}
              suggestions={suggestions}
            />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export function BucketList({ path }: { path: string }) {
  const params = useParams();
  const { items, loadError, reload, update } = useItems();
  const category = categories.find(({ key }) => key === params.category);
  if (!category) return <Navigate to={`${path}/${categories[0].key}`} replace />;

  return (
    <div className="flex flex-col gap-4">
      <CategoryTabs path={path} tabs={categories} />
      <ItemsExcel />
      {/* A failed reload keeps the last list on screen, but says so and offers a retry. */}
      {items !== null && loadError ? <LoadFailed cause={loadError} reload={reload} /> : null}
      {items === null ? (
        loadError ? (
          <LoadFailed cause={loadError} reload={reload} />
        ) : (
          <Spinner label="Loading items" />
        )
      ) : (
        <CategoryItems
          key={category.key}
          category={category}
          items={items}
          reload={reload}
          update={update}
        />
      )}
    </div>
  );
}
