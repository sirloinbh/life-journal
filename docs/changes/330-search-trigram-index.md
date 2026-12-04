# Trigram indexes for the global search (#330)

- `database/migrations/025_search_trigram_index.sql`: `pg_trgm`, the immutable functions `items_search_text` and `essays_search_text` (the same text the search built per row before: title, subtype, review, tags, companions and detail values for an item; title, body and tags for an essay), and a GIN trigram index on each.
- `backend/src/search.ts`: the search uses those functions and one `haystack ILIKE $n` per word instead of `ILIKE ALL (array)`, which an index cannot answer. Results and the literal handling of `%`, `_` and `\` are unchanged.
- Tests: `search.integration.test.ts` finds Korean text and a detail value and checks with `EXPLAIN` (sequential and plain index scans off, because a tiny table is cheaper to scan) that both trigram indexes answer the query; `search.test.ts` follows the new parameters.

Not done: the items list filter (`items.ts`, title and details only) still uses `jsonb_each_text`; it matches fewer fields than the search, so it needs its own function and index. Words shorter than 3 characters cannot use a trigram index and still scan.
