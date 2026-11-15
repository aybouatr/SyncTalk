BEGIN;

CREATE TABLE IF NOT EXISTS scheduled_sessions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a       BIGINT NOT NULL,                        -- requester
  user_b       BIGINT NOT NULL,           -- partner
  start_at     TIMESTAMPTZ NOT NULL,
  duration_minutes INTEGER NOT NULL DEFAULT 30 CHECK (duration_minutes = 30),
  status       TEXT NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','confirmed','declined','cancelled','started','missed')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (user_a <> user_b)
);

-- Indexes for fast lookups
CREATE INDEX IF NOT EXISTS scheduled_sessions_user_a_idx ON scheduled_sessions (user_a, start_at);
CREATE INDEX IF NOT EXISTS scheduled_sessions_user_b_idx ON scheduled_sessions (user_b, start_at);

-- Index for cron jobs scanning live/upcoming sessions
CREATE INDEX IF NOT EXISTS scheduled_sessions_live_idx ON scheduled_sessions (start_at)
  WHERE status IN ('pending', 'confirmed');

COMMIT;
