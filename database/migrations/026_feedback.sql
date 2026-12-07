-- In-app feedback and privacy-friendly usage counts (#1328): the tables of the managed standard/feedback.ts.
-- A feedback message is the one free text stored here; usage is a counter per day and action name, no user or session.
CREATE TABLE IF NOT EXISTS feedback (
  id bigserial PRIMARY KEY,
  category text NOT NULL CHECK (category IN ('bug', 'idea', 'other')),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 2000),
  path text NOT NULL CHECK (char_length(path) BETWEEN 1 AND 100),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS feedback_created_at_idx ON feedback (created_at);
CREATE TABLE IF NOT EXISTS usage_counts (
  day date NOT NULL,
  action text NOT NULL CHECK (action ~ '^[a-z0-9][a-z0-9-]{0,39}$'),
  count integer NOT NULL DEFAULT 0 CHECK (count >= 0),
  PRIMARY KEY (day, action)
);
