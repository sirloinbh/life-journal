-- The daily diary was removed (#274): its tables, the trigger that kept the item links in step, and the
-- trigger function go. The data is not copied anywhere; the user downloads a JSON export first (see the PR).
DROP TRIGGER IF EXISTS items_unlink_moved_journal ON items;
DROP FUNCTION IF EXISTS journal_entry_items_unlink_moved();
DROP TABLE IF EXISTS journal_entry_items;
DROP TABLE IF EXISTS journal_entries;
