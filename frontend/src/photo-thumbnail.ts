// #437: the browser makes a small copy of a photo at upload, so the photo grid does not load the originals.

/** The shorter side in pixels: the grid tile is at most about 240 CSS pixels wide, on a screen with two pixels each. */
const SHORT_SIDE = 480;
/** A smaller original is quick enough as it is. */
const SMALL_FILE_BYTES = 100 * 1024;
/** The server's limit (backend/src/item-photos.ts). */
const MAX_THUMBNAIL_BYTES = 512 * 1024;

/** A JPEG copy with the same shape, or null when none is needed or this browser cannot make one. */
export async function makeThumbnail(file: File): Promise<Blob | null> {
  if (file.size <= SMALL_FILE_BYTES) return null;
  let picture: ImageBitmap | undefined;
  try {
    // Turns the picture the way the camera was held (EXIF), like an <img> does.
    picture = await createImageBitmap(file);
    const scale = Math.min(1, SHORT_SIDE / Math.min(picture.width, picture.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(picture.width * scale);
    canvas.height = Math.round(picture.height * scale);
    const context = canvas.getContext('2d');
    if (!context) return null;
    // A JPEG has no transparency: without this a clear background turns black.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.8),
    );
    return blob && blob.type === 'image/jpeg' && blob.size <= MAX_THUMBNAIL_BYTES ? blob : null;
  } catch {
    return null;
  } finally {
    picture?.close();
  }
}
