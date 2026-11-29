-- The Documents page and the Notion import were removed (#275): the table of imported pages goes with them.
-- The data is not copied anywhere; the user downloads a JSON export first (see the PR).
DROP TABLE IF EXISTS notion_pages;
