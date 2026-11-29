# #262 Add Restaurants and Things to buy to the bucket list

- Issue: [#262](https://github.com/sirloinbh/life-journal/issues/262)
- Branch: `feat/262-restaurant-shopping`

## Changes — 2026-11-29

The bucket list has two new categories, each with a named link.

- `shared/contract.ts` (copied to `backend/src/contract.ts`): `restaurant` ("Restaurants": area, cuisine; taste, service, atmosphere, value) and `shopping` ("Things to buy": shop, brand; quality, value, satisfaction). `CategoryRule` gets an optional `linkLabel`: "Naver Map link" for restaurants, "Shop link" for things to buy, "Link" for the rest.
- Migration `019_restaurant_shopping_categories.sql` replaces `items_category_check` with the eight keys (drop by name, then add; safe to run again).
- Frontend: the item form labels the field with the category's link name, and the item card shows "Open Naver Map link" / "Open Shop link" (other categories keep "Open link"). The links still open in a new tab and still accept only http or https.
- Everything else (validation, list filter, sort order, stats, calendar, search, the AI tool `list_items`, export and restore) already follows `CATEGORY_KEYS`, so it needed no code change. `docs/openapi.json` lists the two new keys in the category enums.
- Restaurant links accept any http(s) address, so pasted share links are never blocked.

## Tests

- `backend/test/db.integration.test.ts`: both categories are created and read with details, link, and sub-ratings; migration 019 applies twice to a table with rows and still rejects an unknown key.
- `backend/test/category-contract.test.ts`: the latest CHECK matches the shared table (existing test, now covers the eight keys).
- Stats tests list the eight categories.
- `frontend/src/bucket-list.test.tsx`: the add, edit, complete, reopen, and delete cycle and the rating criteria run on both new tabs; the link field and card link carry the category's name.

## Verification

`npm run check`: pass (frontend 634 passed, 3 skipped; backend 365 tests, 0 failed, 57 skipped because no `TEST_DATABASE_URL` was set, so the DB integration tests did not run locally; CI runs them).
