// The server's rules (backend/src/item-photos.ts), checked in the browser first so a wrong file fails at once.
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_PHOTOS_PER_ITEM = 10;
export const PHOTO_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

export const photosPath = (itemId: number) => `/api/items/${itemId}/photos`;
export const photoUrl = (itemId: number, photoId: number) => `${photosPath(itemId)}/${photoId}`;

type Added = { id: number; createdAt: string };
/**
 * The addresses of the pictures. The browser keeps them for a year, and a restore can give an old id to a new photo, so the
 * time the photo was added makes the address unique (#439).
 */
const version = ({ createdAt }: Added) => `v=${Date.parse(createdAt)}`;
export const pictureUrl = (itemId: number, photo: Added) =>
  `${photoUrl(itemId, photo.id)}?${version(photo)}`;
/** The small picture for the grid (#437). The server answers the original when the photo has none. */
export const thumbnailUrl = (itemId: number, photo: Added) =>
  `${photoUrl(itemId, photo.id)}?size=thumb&${version(photo)}`;
