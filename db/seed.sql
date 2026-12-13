-- Sample data for the local database, dated relative to today so the app always looks lived in.
-- `pnpm db:reset` (or `just reset`) wipes the local database, runs every migration, then this file.
-- It never runs against the live database.
INSERT INTO tasks (id, title, due, done_at) VALUES
  ('seed-1', 'Renew the domain name', date('now', '-2 day'), NULL),
  ('seed-2', 'Write the launch post', date('now'), NULL),
  ('seed-3', 'Ask three friends to try the beta', date('now', '+1 day'), NULL),
  ('seed-4', 'Set up a custom domain', date('now', '+5 day'), NULL),
  ('seed-5', 'Read the D1 docs on indexes', NULL, NULL),
  ('seed-6', 'Deploy the first version', date('now', '-1 day'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-1 day')),
  ('seed-7', 'Pick a name', date('now', '-40 day'), strftime('%Y-%m-%dT%H:%M:%fZ', 'now', '-40 day'));
