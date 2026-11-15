BEGIN;

ALTER TABLE scheduled_sessions
    ADD COLUMN IF NOT EXISTS actual_started_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS actual_ended_at TIMESTAMPTZ,
    ADD COLUMN IF NOT EXISTS speaking_seconds INTEGER NOT NULL DEFAULT 0;

ALTER TABLE scheduled_sessions DROP CONSTRAINT IF EXISTS scheduled_sessions_status_check;
ALTER TABLE scheduled_sessions ADD CONSTRAINT scheduled_sessions_status_check
    CHECK (status IN ('pending','confirmed','declined','cancelled','started','missed','completed'));

ALTER TABLE scheduled_sessions DROP CONSTRAINT IF EXISTS scheduled_sessions_actual_time_check;
ALTER TABLE scheduled_sessions ADD CONSTRAINT scheduled_sessions_actual_time_check CHECK (
    (status <> 'completed' AND actual_started_at IS NULL AND actual_ended_at IS NULL AND speaking_seconds = 0)
    OR
    (status = 'completed' AND actual_started_at IS NOT NULL AND actual_ended_at IS NOT NULL
     AND actual_ended_at > actual_started_at
     AND speaking_seconds = FLOOR(EXTRACT(EPOCH FROM actual_ended_at - actual_started_at)))
);

COMMIT;
