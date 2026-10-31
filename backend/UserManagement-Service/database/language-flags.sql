-- Upgrade existing databases without changing language IDs or custom flags.
BEGIN;

ALTER TABLE languages
    ADD COLUMN IF NOT EXISTS flag VARCHAR(16) NOT NULL DEFAULT '🌐';

UPDATE languages
SET flag = CASE lower(language)
    WHEN 'english' THEN '🇬🇧'
    WHEN 'french' THEN '🇫🇷'
END
WHERE flag = '🌐' AND lower(language) IN ('english', 'french');

COMMIT;
