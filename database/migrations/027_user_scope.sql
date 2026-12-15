-- Per-user data (#323, epic sirloinbh/project-standards#1321). Every table of user data gets a user_id and a row-level
-- security policy: a request sees and writes only the rows of app.user_id, the user the API sets per connection.
--
-- The rows that exist today belong to the owner. Their id is the database setting app.owner_id, set once on the server
-- (ALTER DATABASE ... SET app.owner_id = '<shared-auth user id>'); this file fails, and changes nothing, when rows exist
-- and it is not set. The default of user_id is the connection's app.user_id, so an INSERT needs no change; outside a
-- request (tests, local runs, the jobs) the default is 'local'.
--
-- Shared on purpose, no user_id: app_settings, the Level module tables (central module), feedback and usage_counts
-- (anonymous counters). Single-owner and closed to other users in the API until the next stage: the Level module.
DO $$
DECLARE
  owner text := nullif(current_setting('app.owner_id', true), '');
  tbl text;
  missing bigint;
BEGIN
  FOREACH tbl IN ARRAY ARRAY[
    'items', 'learned_terms', 'audit_log', 'item_quotes', 'item_logs', 'essays', 'book_reports', 'item_photos'
  ] LOOP
    EXECUTE format('ALTER TABLE %I ADD COLUMN IF NOT EXISTS user_id text', tbl);
    EXECUTE format('SELECT count(*) FROM %I WHERE user_id IS NULL', tbl) INTO missing;
    IF missing > 0 AND owner IS NULL THEN
      RAISE EXCEPTION 'app.owner_id is not set, but % has % rows to give to the owner', tbl, missing;
    END IF;
    EXECUTE format('UPDATE %I SET user_id = $1 WHERE user_id IS NULL', tbl) USING owner;
    EXECUTE format(
      'ALTER TABLE %I ALTER COLUMN user_id SET DEFAULT coalesce(nullif(current_setting(''app.user_id'', true), ''''), ''local'')',
      tbl);
    EXECUTE format('ALTER TABLE %I ALTER COLUMN user_id SET NOT NULL', tbl);
    EXECUTE format('CREATE INDEX IF NOT EXISTS %I ON %I (user_id)', tbl || '_user_id_idx', tbl);
    EXECUTE format('ALTER TABLE %I ENABLE ROW LEVEL SECURITY', tbl);
    EXECUTE format('ALTER TABLE %I FORCE ROW LEVEL SECURITY', tbl);
    EXECUTE format('DROP POLICY IF EXISTS %I ON %I', tbl || '_user_isolation', tbl);
    EXECUTE format(
      'CREATE POLICY %I ON %I USING (user_id = current_setting(''app.user_id'', true)) WITH CHECK (user_id = current_setting(''app.user_id'', true))',
      tbl || '_user_isolation', tbl);
  END LOOP;
END
$$;

-- "One per person" keys now include the person.
ALTER TABLE learned_terms DROP CONSTRAINT learned_terms_pkey;
ALTER TABLE learned_terms ADD PRIMARY KEY (user_id, term_id);
ALTER TABLE book_reports DROP CONSTRAINT book_reports_week_start_key;
ALTER TABLE book_reports ADD CONSTRAINT book_reports_week_start_key UNIQUE (user_id, week_start);
