import { type MouseEvent, type RefObject, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useParams } from 'react-router';

import { CompleteForm } from './bucket-list/complete-form';
import { ItemCard } from './bucket-list/item-card';
import { ItemForm } from './bucket-list/item-form';
import { RatingForm } from './bucket-list/rating-form';
import { ReviewForm } from './bucket-list/review-form';
import { SaveItem } from './bucket-list/types';
import { useItems, useItemWrites } from './bucket-list/use-items';
import { CategoryTabs } from './category-tabs';
import { NoFilterResults } from './components/empty-states/empty-states';
import { LoadingRegion } from './components/load-state/load-state';
import { ToggleChips } from './components/toggle-chips/toggle-chips';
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
import { toast } from './components/ui/sonner';
import { UnsavedChangesDialog } from './components/unsaved-changes/unsaved-changes-dialog';
import { useUnsavedChanges } from './components/unsaved-changes/use-unsaved-changes';
import { type DetailTab, ItemDetail } from './item-detail';
import { categories, type Category, type Item, itemAnchor, itemCount, usedNames } from './items';
import { ItemsExcel } from './items-excel';
import { RequestError } from './lib/api';
import { deleteWithUndo, pendingKey, usePendingDeletes } from './lib/delete-with-undo';
import { FormChangesContext, useChangedForms } from './lib/form-changes';
import { AddIcon } from './lib/icons';
import { errorText, useNotice } from './lib/use-notice';
import { useUrlParam } from './lib/use-url-param';
import { LoadFailed } from './load-failed';

type FormModal =
  | { kind: 'new' }
  | { kind: 'edit'; item: Item }
  | { kind: 'complete'; item: Item }
  | { kind: 'rate'; item: Item }
  | { kind: 'review'; item: Item }
  | { kind: 'detail'; item: Item; tab: DetailTab };

const STATUS_CHIPS = [
  { value: 'all', label: 'All' },
  { value: 'wishlist', label: 'Want to do' },
  { value: 'done', label: 'Done' },
];

const FORM_TITLES = {
  new: 'Add item',
  edit: 'Edit item',
  complete: 'Mark as done',
  rate: 'Rating',
  review: 'Review',
  detail: 'Details',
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
  const { notice, status: say } = useNotice();
  const writes = useItemWrites();
  // The last form stays in `modal` after closing, so the closing animation keeps its content.
  const [modal, setModal] = useState<FormModal>({ kind: 'new' });
  const [formOpen, setFormOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const opener = useRef<HTMLElement | null>(null);
  const addButton = useRef<HTMLButtonElement>(null);
  const floatingAddButton = useRef<HTMLButtonElement>(null);
  const pendingDeletes = usePendingDeletes();
  const inCategory = items.filter(
    (item) => item.category === category.key && !pendingDeletes.has(pendingKey('item', item.id)),
  );
  // The status filter is kept in the address (?status=), like the table view filters (#334).
  const [status, setStatus] = useUrlParam('status');
  const filter = status === 'wishlist' || status === 'done' ? status : '';
  const shown = filter ? inCategory.filter((item) => item.status === filter) : inCategory;
  const suggestions = useMemo(
    () => ({ tags: usedNames(items, 'tags'), companions: usedNames(items, 'companions') }),
    [items],
  );
  const linked = useLinkedItem();
  // A closing form is still on screen during its animation and must not submit again.
  const pending = saving || !formOpen;
  // #444: typed input is not dropped without a question, by closing the dialog or by changing its tab.
  const { changed, report } = useChangedForms();
  const { guard, dialogProps } = useUnsavedChanges({ dirty: changed });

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
      say(done);
      setFormOpen(false);
    } catch (cause) {
      if (cause instanceof RequestError && cause.status === 404) void reload();
      throw cause;
    } finally {
      setSaving(false);
    }
  };

  /** Where the focus goes when this item's card leaves the list: the next card, the one before, or the add button. */
  const neighbourOf = (item: Item) => {
    const index = shown.findIndex(({ id }) => id === item.id);
    const neighbour = shown[index + 1] ?? shown[index - 1];
    if (neighbour) return document.getElementById(itemAnchor(neighbour.id));
    // The button beside the count is hidden on a phone, and the floating one everywhere else.
    return addButton.current?.getClientRects().length
      ? addButton.current
      : floatingAddButton.current;
  };

  const reopenItem = async (item: Item, focusRef: RefObject<HTMLElement | null>) => {
    // Set before the request, because the card changes as soon as the answer is there. With the Done filter it goes away.
    focusRef.current =
      filter === 'done' ? neighbourOf(item) : document.getElementById(itemAnchor(item.id));
    try {
      const fields = {
        status: 'wishlist',
        completedDate: null,
        rating: null,
        subRatings: {},
        review: null,
      };
      keepSaved(await writes.save({ id: item.id, fields }));
      say('Marked as not done');
    } catch (cause) {
      // A toast, because the message above the list can be far from this card (#446).
      toast.error(`${item.title} was not changed: ${errorText(cause)}`);
      if (cause instanceof RequestError && cause.status === 404) {
        // The item is gone, so there is nothing to try again and its card goes away.
        focusRef.current = neighbourOf(item);
      } else {
        // The dialog stays open; Cancel then goes back to the button.
        focusRef.current = null;
        throw cause;
      }
    } finally {
      void reload();
    }
  };

  // #440: the item leaves the list at once, and the request goes out only when the Undo toast ends. Until then nothing
  // is deleted, so Undo, or closing the page, keeps the item with all its records and photos.
  const removeItem = (item: Item) => {
    deleteWithUndo({
      key: pendingKey('item', item.id),
      message: 'Deleted the item. Undo brings it back with its records and photos.',
      run: async () => {
        await writes.remove(item.id);
        update((current) => current.filter(({ id }) => id !== item.id));
        void reload();
      },
      // A toast, because another category or page may be open by now.
      onError: (cause) => {
        toast.error(`${item.title} was not deleted: ${errorText(cause, 'The delete failed')}`);
        void reload();
      },
    });
    return neighbourOf(item);
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <p className="text-body-sm text-muted-foreground">{itemCount(shown.length)}</p>
        <Button
          ref={addButton}
          className="max-md:hidden"
          onClick={(event) => openForm({ kind: 'new' }, event)}
        >
          Add item
        </Button>
      </div>
      <ToggleChips
        aria-label="Show"
        options={STATUS_CHIPS}
        value={filter || 'all'}
        onValueChange={(value) => {
          // Pressing the chosen chip again clears a chip group; the filter then stays on All.
          if (value) setStatus(value === 'all' ? '' : value);
        }}
      />
      <Notice notice={notice} className="wrap-anywhere" />
      {shown.length === 0 && filter && inCategory.length > 0 ? (
        <NoFilterResults subject="items" onReset={() => setStatus('')} />
      ) : shown.length === 0 ? (
        <EmptyState
          title={`No ${category.label} items`}
          description="Add the first one."
          action={
            <Button onClick={(event) => openForm({ kind: 'new' }, event)}>
              Add the first item
            </Button>
          }
        />
      ) : (
        <ul className="flex flex-col gap-3 md:grid md:grid-cols-2 xl:grid-cols-3">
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
                onDetails={(event) => openForm({ kind: 'detail', item, tab: 'info' }, event)}
                onEdit={(event) => openForm({ kind: 'edit', item }, event)}
                onRate={(event) => openForm({ kind: 'rate', item }, event)}
                onReview={(event) => openForm({ kind: 'review', item }, event)}
                onComplete={(event) => openForm({ kind: 'complete', item }, event)}
                onQuotes={(event) => openForm({ kind: 'detail', item, tab: 'quotes' }, event)}
                onLogs={(event) => openForm({ kind: 'detail', item, tab: 'logs' }, event)}
                onPhotos={(event) => openForm({ kind: 'detail', item, tab: 'photos' }, event)}
                onReopen={(focusRef) => reopenItem(item, focusRef)}
                onDelete={() => removeItem(item)}
              />
            </li>
          ))}
        </ul>
      )}
      {/* A floating add button on a phone, above the bottom tab bar, so adding stays one tap away on a long list. */}
      <Button
        ref={floatingAddButton}
        type="button"
        size="icon"
        aria-label="Add a new item"
        className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[var(--z-sticky)] size-14 rounded-full shadow-lg md:hidden"
        onClick={(event) => openForm({ kind: 'new' }, event)}
      >
        <AddIcon aria-hidden className="size-6" />
      </Button>
      <Dialog
        open={formOpen}
        onOpenChange={(open) => {
          if (!open && !saving) guard(() => setFormOpen(false));
        }}
      >
        <DialogContent
          layout={modal.kind === 'detail' ? 'sheet' : 'center'}
          onCloseAutoFocus={(event) => {
            // These dialogs have no trigger for Radix to return to. A marked-done item has lost its button.
            event.preventDefault();
            (opener.current?.isConnected ? opener.current : addButton.current)?.focus();
          }}
        >
          <DialogHeader>
            <DialogTitle>{FORM_TITLES[modal.kind]}</DialogTitle>
            <DialogDescription className="wrap-anywhere">
              {modal.kind === 'new' ? category.label : modal.item.title}
            </DialogDescription>
          </DialogHeader>
          <FormChangesContext value={report}>
            {modal.kind === 'detail' ? (
              <ItemDetail
                key={modal.item.id}
                item={modal.item}
                category={category}
                tab={modal.tab}
                onTabChange={(tab) => guard(() => setModal({ ...modal, tab }))}
              />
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
          </FormChangesContext>
        </DialogContent>
      </Dialog>
      <UnsavedChangesDialog {...dialogProps} />
    </>
  );
}

export function BucketList({ path }: { path: string }) {
  const params = useParams();
  const { items, loadError, reload, update } = useItems();
  const category = categories.find(({ key }) => key === params['category']);
  if (!category) return <Navigate to={`${path}/${categories[0]?.key ?? ''}`} replace />;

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
          <LoadingRegion label="Loading items" />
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
