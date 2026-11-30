-- Photos of items (#29). The picture itself lives in S3 under `object_key` (photos/<item id>/<random>.<ext>);
-- this table keeps the list per item. A row goes when its item is deleted; the API then removes the objects.
-- Safe to run again: the table and index are created only when missing.
-- No BEGIN/COMMIT here: the migration runner wraps each file in one (#83).
CREATE TABLE IF NOT EXISTS item_photos (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  item_id bigint NOT NULL REFERENCES items (id) ON DELETE CASCADE,
  object_key text NOT NULL
    CONSTRAINT item_photos_object_key_check CHECK (object_key ~ '^photos/[0-9]+/[0-9a-f-]{36}\.(jpg|png|webp)$'),
  content_type text NOT NULL
    CONSTRAINT item_photos_content_type_check CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes integer NOT NULL
    CONSTRAINT item_photos_size_check CHECK (size_bytes BETWEEN 1 AND 5242880),
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT item_photos_object_key_key UNIQUE (object_key)
);

CREATE INDEX IF NOT EXISTS item_photos_item_id_idx ON item_photos (item_id, id);
