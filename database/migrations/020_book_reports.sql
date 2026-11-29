-- One book report per week (#272): the week starts on a Sunday (the calendar's week), the title is 1 to 200
-- characters, and the text is 1 to 20,000 characters. item_id optionally points at a reading item; deleting
-- the item keeps the report (the title stays) and clears the link.
-- The API trims, normalizes line breaks, and refuses a week after the current one; the CHECKs only stop rows
-- written another way.
-- Safe to run again: the table is created only when missing.
-- No BEGIN/COMMIT here: the migration runner wraps each file in one (#83).
CREATE TABLE IF NOT EXISTS book_reports (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  week_start date NOT NULL,
  item_id bigint REFERENCES items (id) ON DELETE SET NULL,
  book_title text NOT NULL,
  body text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT book_reports_week_start_key UNIQUE (week_start),
  CONSTRAINT book_reports_week_start_check CHECK (EXTRACT(DOW FROM week_start) = 0),
  CONSTRAINT book_reports_title_check CHECK (char_length(book_title) BETWEEN 1 AND 200),
  CONSTRAINT book_reports_body_check CHECK (char_length(body) BETWEEN 1 AND 20000)
);
