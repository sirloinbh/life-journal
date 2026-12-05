# #326 Layer the items API into schema, store and router files

- `backend/src/items-schema.ts`: the item Zod schemas, the cross-field checks (`parseItem`) and the list query (`listQuery`).
- `backend/src/items-store.ts`: all SQL for items: `listItems`, `listItemsPage`, `insertItem`, `findItem`, `listUsedNames`, `patchItem` (the read-merge-validate-write in one transaction) and `deleteItem`.
- `backend/src/items.ts`: only `createItemsRouter` wiring; no SQL in the route handlers.
- `ai-tools.ts`, `essays.ts`, `items-excel.ts`, `openapi.ts` and `today-summary.ts` import from the new files. No behavior change.
