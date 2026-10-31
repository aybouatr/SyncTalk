-- Existing credentials remain usable. New registrations explicitly start FALSE.
ALTER TABLE auth_student
    ADD COLUMN IF NOT EXISTS registration_completed BOOLEAN NOT NULL DEFAULT TRUE;
