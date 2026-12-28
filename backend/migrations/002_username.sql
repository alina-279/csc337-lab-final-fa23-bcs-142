-- Lab final: the /api/v1 login uses a username instead of an email address.
ALTER TABLE users ADD COLUMN IF NOT EXISTS username citext UNIQUE;
