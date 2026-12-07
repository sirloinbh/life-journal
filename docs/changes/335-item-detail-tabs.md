# #335 Item detail panel with tabs, a photo upload queue and a lightbox

Epic #332, project-standards#1331 (Atlas: tabs with counts, bottom-sheet, upload-queue, retry, lightbox, photo-grid).

- `item-detail.tsx` (new): the Quotes, Tastings or visits, and Photos buttons on a card now open one panel with Info, Quotes (books), Tastings or visits (drinks and travel) and Photos tabs, each with a count badge. The panel opens on the tab of the button pressed, and is a bottom sheet on a phone (`layout="sheet"`). The counts read the same query keys as the tab bodies, so nothing loads twice.
- `item-keys.ts` (new): the paths and query keys of the quotes, logs and photos lists, moved out of the component files so the panel can share them.
- `item-photos.tsx`: the file picker is the kit's `FileUpload` (drop, paste, or a button) with the server's type, size and count rules. Chosen photos go through an `UploadQueue`: one at a time, with progress status, and a failed one stays with its reason and a Retry. A thumbnail opens in a large view (lightbox dialog) that closes with Escape or the close button.
- Tests: the tabs and counts, the retry from the queue, the lightbox, the refusal messages of the file rules. The fake API answers the photo list for the counts.

Verification: `npm run check`.
