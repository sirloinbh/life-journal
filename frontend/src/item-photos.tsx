import { useQueryClient } from '@tanstack/react-query';
import { useRef, useState } from 'react';

import { FileUpload } from './components/file-upload/file-upload';
import type { UploadItem } from './components/file-upload/upload-files';
import { UploadQueue } from './components/file-upload/upload-queue';
import { LoadingRegion } from './components/load-state/load-state';
import { Button } from './components/ui/button';
import { ConfirmDialog } from './components/ui/confirm-dialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from './components/ui/dialog';
import { EmptyState } from './components/ui/empty-state';
import { Notice } from './components/ui/notice';
import { photosKey } from './item-keys';
import {
  MAX_PHOTO_BYTES,
  MAX_PHOTOS_PER_ITEM,
  PHOTO_TYPES,
  photosPath,
  photoUrl,
  thumbnailUrl,
} from './item-photos-data';
import type { Item } from './items';
import { useApiMutation, useApiQuery } from './lib/query';
import { errorText, useNotice } from './lib/use-notice';
import { LoadFailed } from './load-failed';
import { makeThumbnail } from './photo-thumbnail';

/** A photo of an item (#29). The picture is read from `photoUrl`; the list holds only its facts. */
type Photo = { id: number; contentType: string; sizeBytes: number };

async function uploadPhoto(itemId: number, file: File): Promise<Photo> {
  let response: Response;
  try {
    response = await fetch(photosPath(itemId), {
      method: 'POST',
      headers: { 'content-type': file.type },
      body: file,
      credentials: 'same-origin',
    });
  } catch {
    throw new Error('Cannot reach the server');
  }
  const body = (await response.json().catch(() => null)) as { error?: unknown } | null;
  if (!response.ok) {
    throw new Error(
      typeof body?.error === 'string' && body.error
        ? body.error
        : response.status === 413
          ? 'The photo is too large for the server'
          : `The upload failed (HTTP ${response.status})`,
    );
  }
  return body as unknown as Photo;
}

/** Stores the small picture (#437). The photo is already saved, so a failure only means that the grid shows the original. */
async function uploadThumbnail(itemId: number, photoId: number, file: File) {
  const thumbnail = await makeThumbnail(file);
  if (!thumbnail) return;
  await fetch(`${photoUrl(itemId, photoId)}/thumbnail`, {
    method: 'PUT',
    headers: { 'content-type': 'image/jpeg' },
    body: thumbnail,
    credentials: 'same-origin',
    signal: AbortSignal.timeout(20_000),
  }).catch(() => undefined);
}

/** The photos of an item with thumbnails, a large view, upload, and delete; shown in the item's dialog. */
export function ItemPhotos({ item }: { item: Item }) {
  const queryClient = useQueryClient();
  const key = photosKey(item.id);
  const query = useApiQuery<{ photos: Photo[]; enabled: boolean }>(key, photosPath(item.id));
  const { notice, status, clear } = useNotice();
  // #487: a failed delete shows beside its photo, because the notice above can be off the screen.
  const [failedDelete, setFailedDelete] = useState<{ photoId: number; text: string } | null>(null);
  const [viewing, setViewing] = useState<number | null>(null);
  // #449: where the focus goes after the large photo closes or a photo is deleted.
  const thumbnails = useRef(new Map<number, HTMLButtonElement>());
  const pressed = useRef<HTMLButtonElement | null>(null);
  const uploadBox = useRef<HTMLDivElement>(null);
  const focusAfterDelete = useRef<HTMLElement | null>(null);
  // The upload queue (#335): files wait, upload one after another, and a failed one stays with its reason and a Retry.
  const [queue, setQueue] = useState<UploadItem[]>([]);
  // The same queue for the running upload loop, which must see files added, retried, or removed meanwhile (#427).
  const entries = useRef<UploadItem[]>([]);
  const update = (change: (current: UploadItem[]) => UploadItem[]) => {
    entries.current = change(entries.current);
    setQueue(entries.current);
  };
  const busy = useRef(false);
  const counter = useRef(0);
  const remove = useApiMutation<void, number>(
    (photoId) => ({ path: photoUrl(item.id, photoId), method: 'DELETE' }),
    { invalidate: [key] },
  );
  const photos = query.data?.photos;
  const enabled = query.data?.enabled ?? true;

  const patch = (id: string, change: Partial<UploadItem>) =>
    update((current) =>
      current.map((entry) => (entry.id === id ? { ...entry, ...change } : entry)),
    );

  const upload = async (entry: UploadItem) => {
    patch(entry.id, { status: 'uploading', error: undefined });
    try {
      const photo = await uploadPhoto(item.id, entry.file);
      // Before the list is asked again, so the grid does not load the original first.
      await uploadThumbnail(item.id, photo.id, entry.file);
      await queryClient.invalidateQueries({ queryKey: key });
      update((current) => current.filter(({ id: queued }) => queued !== entry.id));
      status('Added the photo');
    } catch (cause) {
      patch(entry.id, {
        status: 'error',
        error: cause instanceof Error ? cause.message : 'The upload failed',
      });
    }
  };

  // One at a time, so the server's limit of ten photos is checked in order.
  const drain = async () => {
    if (busy.current) return;
    busy.current = true;
    try {
      for (;;) {
        const next = entries.current.find((entry) => entry.status === 'queued');
        if (!next) break;
        await upload(next);
      }
    } finally {
      busy.current = false;
    }
  };

  const addFiles = (files: File[]) => {
    clear();
    const added = files.map<UploadItem>((file) => {
      counter.current += 1;
      return { id: String(counter.current), file, status: 'queued' };
    });
    update((current) => [...current, ...added]);
    void drain();
  };

  const retry = (id: string) => {
    patch(id, { status: 'queued', error: undefined });
    void drain();
  };

  const open = photos?.find(({ id: photoId }) => photoId === viewing);

  return (
    <div className="flex flex-col gap-4">
      <Notice notice={notice} className="wrap-anywhere" />
      {photos === undefined ? (
        query.isError ? (
          <LoadFailed
            cause={query.error}
            reload={async () => {
              await query.refetch();
            }}
          />
        ) : (
          <LoadingRegion label="Loading photos" />
        )
      ) : (
        <>
          {!enabled ? (
            <p className="text-body-sm text-muted-foreground">
              Photo storage is not set up yet, so photos cannot be added or shown.
            </p>
          ) : null}
          <Dialog open={Boolean(open)} onOpenChange={(next) => !next && setViewing(null)}>
            <DialogContent
              className="sm:max-w-3xl"
              onCloseAutoFocus={(event) => {
                // This dialog has no trigger for Radix to return to.
                event.preventDefault();
                pressed.current?.focus();
              }}
            >
              <DialogHeader>
                <DialogTitle>Photo</DialogTitle>
                <DialogDescription className="wrap-anywhere">{item.title}</DialogDescription>
              </DialogHeader>
              {open ? (
                <img
                  src={photoUrl(item.id, open.id)}
                  alt={`${item.title}, large`}
                  className="max-h-[70dvh] w-full rounded-md border object-contain"
                />
              ) : null}
            </DialogContent>
          </Dialog>
          {photos.length === 0 ? (
            <EmptyState
              headingLevel="h3"
              title="No photos yet"
              description="Drop, paste or choose a photo in the box below."
            />
          ) : (
            <ul aria-label={`Photos of ${item.title}`} className="grid grid-cols-2 gap-3">
              {photos.map((photo, index) => (
                <li key={photo.id} className="flex flex-col gap-2 rounded-md border p-2">
                  <button
                    type="button"
                    ref={(button) => {
                      if (button) thumbnails.current.set(photo.id, button);
                      return () => void thumbnails.current.delete(photo.id);
                    }}
                    aria-label={`View photo ${index + 1} large`}
                    onClick={(event) => {
                      pressed.current = event.currentTarget;
                      setViewing(photo.id);
                    }}
                  >
                    {enabled ? (
                      <img
                        src={thumbnailUrl(item.id, photo.id)}
                        alt={`${item.title}, ${index + 1} of ${photos.length}`}
                        loading="lazy"
                        className="aspect-square w-full rounded object-cover"
                      />
                    ) : (
                      `Photo ${index + 1}`
                    )}
                  </button>
                  <ConfirmDialog
                    title="Delete this photo?"
                    description={<span className="wrap-anywhere">This deletes the photo.</span>}
                    returnFocusRef={focusAfterDelete}
                    onConfirm={async () => {
                      clear();
                      setFailedDelete(null);
                      // Set before the request: the photo and this dialog may be gone when it ends.
                      const neighbour = photos[index + 1] ?? photos[index - 1];
                      focusAfterDelete.current =
                        (neighbour && thumbnails.current.get(neighbour.id)) ??
                        uploadBox.current?.querySelector('input') ??
                        null;
                      try {
                        await remove.mutateAsync(photo.id);
                        if (viewing === photo.id) setViewing(null);
                        status('Deleted the photo');
                      } catch (cause) {
                        // The photo stays, and so does its Delete button.
                        focusAfterDelete.current = null;
                        setFailedDelete({ photoId: photo.id, text: errorText(cause) });
                      }
                    }}
                    trigger={
                      <Button size="sm" variant="outline" aria-label={`Delete photo ${index + 1}`}>
                        Delete
                      </Button>
                    }
                  />
                  <Notice
                    className="wrap-anywhere"
                    notice={
                      failedDelete?.photoId === photo.id
                        ? { kind: 'error', text: `Not deleted: ${failedDelete.text}` }
                        : undefined
                    }
                  />
                </li>
              ))}
            </ul>
          )}
          {enabled ? (
            <div ref={uploadBox} className="flex flex-col gap-3 border-t pt-4">
              <FileUpload
                accept={PHOTO_TYPES.join(',')}
                maxSize={MAX_PHOTO_BYTES}
                maxFiles={MAX_PHOTOS_PER_ITEM}
                currentCount={photos.length + queue.length}
                disabled={photos.length + queue.length >= MAX_PHOTOS_PER_ITEM}
                label="Drop photos here or"
                buttonLabel="Add a photo"
                onFiles={addFiles}
              />
              <UploadQueue
                label="Photo uploads"
                items={queue}
                onRetry={retry}
                onRemove={(queued) =>
                  update((current) => current.filter(({ id: entry }) => entry !== queued))
                }
              />
              {photos.length >= MAX_PHOTOS_PER_ITEM ? (
                <p className="text-body-sm text-muted-foreground">
                  An item can have {MAX_PHOTOS_PER_ITEM} photos at most.
                </p>
              ) : null}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
