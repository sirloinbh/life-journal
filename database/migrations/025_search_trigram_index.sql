-- Global search looks words up in one text per item and per essay. These functions build that text, and trigram
-- indexes on them let ILIKE use an index instead of scanning both tables on every keystroke (#330).
-- The functions are plpgsql so Postgres does not inline them: an index expression must be immutable, and the text
-- functions inside (concat_ws, array_to_string) are only stable.
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;

CREATE OR REPLACE FUNCTION items_search_text(
  p_title text, p_subtype text, p_review text, p_tags text[], p_companions text[], p_details jsonb
) RETURNS text LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE AS $$
BEGIN
  RETURN concat_ws(' ', p_title, p_subtype, p_review, array_to_string(p_tags, ' '),
    array_to_string(p_companions, ' '),
    (SELECT string_agg(field.value, ' ') FROM jsonb_each_text(p_details) AS field));
END
$$;

CREATE OR REPLACE FUNCTION essays_search_text(p_title text, p_body text, p_tags text[])
RETURNS text LANGUAGE plpgsql IMMUTABLE PARALLEL SAFE AS $$
BEGIN
  RETURN concat_ws(' ', p_title, p_body, array_to_string(p_tags, ' '));
END
$$;

CREATE INDEX IF NOT EXISTS items_search_trgm_idx ON items
  USING gin (items_search_text(title, subtype, review, tags, companions, details) public.gin_trgm_ops);
CREATE INDEX IF NOT EXISTS essays_search_trgm_idx ON essays
  USING gin (essays_search_text(title, body, tags) public.gin_trgm_ops);
