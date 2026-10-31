-- Google identity belongs to Auth. Existing email/password accounts remain unlinked.
ALTER TABLE auth_student ADD COLUMN IF NOT EXISTS google_subject VARCHAR(255);
CREATE UNIQUE INDEX IF NOT EXISTS auth_student_google_subject_key
    ON auth_student (google_subject) WHERE google_subject IS NOT NULL;
