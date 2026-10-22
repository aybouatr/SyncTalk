-- Existing profiles remain unlinked until their account mapping is verified.
-- Account IDs come from auth_db; there is no cross-database foreign key.
ALTER TABLE student ADD COLUMN IF NOT EXISTS auth_student_id BIGINT;
CREATE UNIQUE INDEX IF NOT EXISTS student_auth_student_id_key ON student (auth_student_id);
