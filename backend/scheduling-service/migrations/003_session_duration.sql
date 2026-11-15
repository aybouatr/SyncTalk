BEGIN;

-- Existing appointments use the same 30-minute duration as new bookings.
ALTER TABLE scheduled_sessions
    ADD COLUMN IF NOT EXISTS duration_minutes INTEGER NOT NULL DEFAULT 30
        CHECK (duration_minutes = 30);

COMMIT;
