-- Keep one feedback per student, using the existing column names and types.
BEGIN;

CREATE TABLE IF NOT EXISTS public.feedbackforstudent (
    id SERIAL PRIMARY KEY,
    student_id INTEGER NOT NULL,
    content TEXT
);

LOCK TABLE public.feedbackforstudent IN ACCESS EXCLUSIVE MODE;

-- Existing tables have no timestamp: the highest generated ID is treated as latest.
DELETE FROM public.feedbackforstudent older
USING public.feedbackforstudent newer
WHERE older.student_id = newer.student_id AND older.id < newer.id;

CREATE UNIQUE INDEX IF NOT EXISTS feedbackforstudent_student_id_key
    ON public.feedbackforstudent (student_id);

COMMIT;
