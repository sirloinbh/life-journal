import { type MouseEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router';

import { CompleteForm } from './bucket-list/complete-form';
import { ItemCard } from './bucket-list/item-card';
import { ItemForm } from './bucket-list/item-form';
import { RatingForm } from './bucket-list/rating-form';
import { ReviewForm } from './bucket-list/review-form';
import { SaveItem } from './bucket-list/types';
import { useItems, useItemWrites } from './bucket-list/use-items';
import { CategoryTabs } from './category-tabs';
import { Button } from './components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './components/ui/dialog';
import { EmptyState } from './components/ui/empty-state';
import { Notice } from './components/ui/notice';
import { Spinner } from './components/ui/spinner';
import { ItemLogs } from './item-logs';
import { ItemPhotos } from './item-photos';
import { ItemQuotes } from './item-quotes';
import {
  categories,
  type Category,
  type Item,
  itemAnchor,
  itemCount,
  logWords,
  usedNames,
} from './items';
import { ItemsExcel } from './items-excel';
import { RequestError } from './lib/api';
import { useNotice } from './lib/use-notice';
import { LoadFailed } from './load-failed';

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
