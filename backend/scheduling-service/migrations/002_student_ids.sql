BEGIN;

-- UUID participants cannot be mapped to Profile IDs without an explicit mapping.
DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'scheduled_sessions'
          AND column_name IN ('user_a', 'user_b') AND data_type = 'uuid'
    ) THEN
        IF EXISTS (SELECT 1 FROM scheduled_sessions) THEN
            RAISE EXCEPTION 'Existing appointments use UUID student IDs. Map these to Profile IDs before migrating; no data was deleted.';
        END IF;
        ALTER TABLE scheduled_sessions DROP CONSTRAINT IF EXISTS scheduled_sessions_check;
        ALTER TABLE scheduled_sessions
            ALTER COLUMN user_a TYPE BIGINT USING user_a::text::bigint,
            ALTER COLUMN user_b TYPE BIGINT USING user_b::text::bigint;
        ALTER TABLE scheduled_sessions ADD CONSTRAINT scheduled_sessions_check CHECK (user_a <> user_b);
    END IF;
END $$;

ALTER TABLE scheduled_sessions DROP CONSTRAINT IF EXISTS scheduled_sessions_student_ids_check;
ALTER TABLE scheduled_sessions ADD CONSTRAINT scheduled_sessions_student_ids_check
    CHECK (user_a BETWEEN 1 AND 9007199254740991 AND user_b BETWEEN 1 AND 9007199254740991);

COMMIT;
