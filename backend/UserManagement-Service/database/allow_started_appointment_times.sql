-- Allow Scheduling to persist the call start before completion.
ALTER TABLE "scheduled_sessions"
    DROP CONSTRAINT "scheduled_sessions_actual_time_check",
    ADD CONSTRAINT "scheduled_sessions_actual_time_check"
    CHECK (
        ("status" <> 'completed'
         AND ("status" = 'started' OR "actual_started_at" IS NULL)
         AND "actual_ended_at" IS NULL AND "speaking_seconds" = 0)
        OR
        ("status" = 'completed' AND "actual_started_at" IS NOT NULL
         AND "actual_ended_at" IS NOT NULL
         AND "actual_ended_at" > "actual_started_at"
         AND "speaking_seconds" = FLOOR(EXTRACT(EPOCH FROM "actual_ended_at" - "actual_started_at")))
    );
