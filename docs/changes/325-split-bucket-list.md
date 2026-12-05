# #325 Split the bucket list screen into a feature folder

- `frontend/src/bucket-list.tsx` (802 lines) keeps `BucketList`, `CategoryItems` and the dialog wiring (about 280 lines).
- `frontend/src/bucket-list/` holds the item form, the complete, rating and review forms, the item card, `form-parts.tsx` (field and buttons), `use-items.ts` (`useItems`, `useItemWrites`) and `types.ts`. Each file is under 300 lines.
- No behavior change; the existing bucket-list tests run unchanged.
