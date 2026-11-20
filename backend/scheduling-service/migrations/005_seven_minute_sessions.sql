BEGIN;

-- Change scheduled duration only; keep IDs, start times and measured call time.
ALTER TABLE scheduled_sessions
    DROP CONSTRAINT IF EXISTS scheduled_sessions_duration_minutes_check;
ALTER TABLE scheduled_sessions ALTER COLUMN duration_minutes SET DEFAULT 7;
UPDATE scheduled_sessions SET duration_minutes = 7 WHERE duration_minutes <> 7;
ALTER TABLE scheduled_sessions ADD CONSTRAINT scheduled_sessions_duration_minutes_check
    CHECK (duration_minutes = 7);

COMMIT;
