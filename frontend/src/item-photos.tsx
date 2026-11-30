import { useQueryClient } from '@tanstack/react-query';
import { type ChangeEvent, useId, useRef, useState } from 'react';

import { Button } from './components/ui/button';
import { ConfirmDialog } from './components/ui/confirm-dialog';
import { Input } from './components/ui/input';
import { Label } from './components/ui/label';
import { Notice } from './components/ui/notice';
import { Spinner } from './components/ui/spinner';
import {
  MAX_PHOTO_BYTES,
  MAX_PHOTOS_PER_ITEM,
  PHOTO_TYPES,
  photosPath,
  photoUrl,
} from './item-photos-data';
import type { Item } from './items';
import { apiKey, useApiMutation, useApiQuery } from './lib/query';
import { useNotice } from './lib/use-notice';
import { LoadFailed } from './load-failed';

/** A photo of an item (#29). The picture is read from `photoUrl`; the list holds only its facts. */
type Photo = { id: number; contentType: string; sizeBytes: number };

// Under the item list key, so a change that refreshes the items also refreshes the photos.
const photosKey = (itemId: number) => apiKey('/api/items', itemId, 'photos');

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

/** The photos of an item with thumbnails, a large view, upload, and delete; shown in the item's dialog. */
export function ItemPhotos({ item }: { item: Item }) {
  const id = useId();
  const queryClient = useQueryClient();
  const key = photosKey(item.id);
  const query = useApiQuery<{ photos: Photo[]; enabled: boolean }>(key, photosPath(item.id));
  const { notice, status, error, clear } = useNotice();
  const [viewing, setViewing] = useState<number | null>(null);
  const [uploading, setUploading] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const remove = useApiMutation<void, number>(
    (photoId) => ({ path: photoUrl(item.id, photoId), method: 'DELETE' }),
    { invalidate: [key] },
  );
  const photos = query.data?.photos;
  const enabled = query.data?.enabled ?? true;

  const choose = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    clear();
    if (!PHOTO_TYPES.includes(file.type)) {
      error('Choose a JPEG, PNG or WebP photo');
      return;
    }
    if (file.size > MAX_PHOTO_BYTES) {
      error('The photo is larger than 5 MB');
      return;
    }
    setUploading(true);
    try {
      await uploadPhoto(item.id, file);
      await queryClient.invalidateQueries({ queryKey: key });
      status('Added the photo');
    } catch (cause) {
      error(cause);
    } finally {
      setUploading(false);
    }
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
          <Spinner label="Loading photos" />
        )
      ) : (
        <>
          {!enabled ? (
            <p className="text-body-sm text-muted-foreground">
              Photo storage is not set up yet, so photos cannot be added or shown.
            </p>
          ) : null}
          {open ? (
            <figure className="flex flex-col gap-2">
              <img
                src={photoUrl(item.id, open.id)}
                alt={`${item.title}, large`}
                className="max-h-96 w-full rounded-md border object-contain"
              />
              <Button size="sm" variant="outline" onClick={() => setViewing(null)}>
                Close the large view
              </Button>
            </figure>
          ) : null}
          {photos.length === 0 ? (
            <p className="text-body-sm text-muted-foreground">No photos yet.</p>
          ) : (
            <ul aria-label={`Photos of ${item.title}`} className="grid grid-cols-2 gap-3">
              {photos.map((photo, index) => (
                <li key={photo.id} className="flex flex-col gap-2 rounded-md border p-2">
                  <button
                    type="button"
                    aria-label={`View photo ${index + 1} large`}
                    onClick={() => setViewing(photo.id)}
                  >
                    {enabled ? (
                      <img
                        src={photoUrl(item.id, photo.id)}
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
                    onConfirm={async () => {
                      try {
                        await remove.mutateAsync(photo.id);
                        if (viewing === photo.id) setViewing(null);
                        status('Deleted the photo');
                      } catch (cause) {
                        error(cause);
                      }
                    }}
                    trigger={
                      <Button size="sm" variant="outline" aria-label={`Delete photo ${index + 1}`}>
                        Delete
                      </Button>
                    }
                  />
                </li>
              ))}
            </ul>
          )}
          {enabled ? (
            <div className="flex flex-col gap-2 border-t pt-4">
              <Label htmlFor={`${id}-file`}>Add a photo (JPEG, PNG or WebP, up to 5 MB)</Label>
              <Input
                ref={input}
                id={`${id}-file`}
                type="file"
                accept={PHOTO_TYPES.join(',')}
                disabled={uploading || photos.length >= MAX_PHOTOS_PER_ITEM}
                onChange={(event) => void choose(event)}
              />
              {photos.length >= MAX_PHOTOS_PER_ITEM ? (
                <p className="text-body-sm text-muted-foreground">
                  An item can have {MAX_PHOTOS_PER_ITEM} photos at most.
                </p>
              ) : null}
              {uploading ? <Spinner label="Uploading" /> : null}
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
