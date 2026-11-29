-- The restaurant and shopping categories (#262). Replaces the category CHECK of 007 so it allows the eight keys.
-- Safe to run again: the old constraint is dropped by name before the new one is added.
-- No BEGIN/COMMIT here: the migration runner (backend/src/migrations.ts) wraps each file in one (#83).
ALTER TABLE items DROP CONSTRAINT IF EXISTS items_category_check;
ALTER TABLE items ADD CONSTRAINT items_category_check
  CHECK (category IN ('reading', 'screen', 'stage', 'drink', 'travel', 'coffee', 'restaurant', 'shopping'));
