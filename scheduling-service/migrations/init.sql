CREATE TABLE scheduled_sessions (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_a       UUID NOT NULL,                        -- requester
  user_b       UUID NOT NULL,           -- partner
  start_at     TIMESTAMPTZ NOT NULL,
  status       TEXT NOT NULL DEFAULT 'pending'
               CHECK (status IN ('pending','confirmed','declined','cancelled','started','missed')),
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (user_a <> user_b)
);

-- Indexes for fast lookups
CREATE INDEX scheduled_sessions_user_a_idx ON scheduled_sessions (user_a, start_at);
CREATE INDEX scheduled_sessions_user_b_idx ON scheduled_sessions (user_b, start_at);

-- Index for cron jobs scanning live/upcoming sessions
CREATE INDEX scheduled_sessions_live_idx ON scheduled_sessions (start_at)
  WHERE status IN ('pending', 'confirmed');