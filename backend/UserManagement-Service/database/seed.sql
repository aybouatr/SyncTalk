-- Safe demo data for a new development database.
-- Every insert is guarded so this file can be run more than once.

DO $$
DECLARE
    nationality_id BIGINT;
    english_id BIGINT;
    french_id BIGINT;
    level_id BIGINT;
    interest_id BIGINT;
    person_one_id BIGINT;
    person_two_id BIGINT;
    person_three_id BIGINT;
    target_one_id BIGINT;
    target_two_id BIGINT;
    student_one_id BIGINT;
    student_two_id BIGINT;
    student_three_id BIGINT;
    item RECORD;
    language_item RECORD;
    nationality_item RECORD;
    level_item RECORD;
BEGIN
    SELECT id INTO nationality_id
    FROM nationality
    WHERE name_country = 'France'
    LIMIT 1;

    IF nationality_id IS NULL THEN
        INSERT INTO nationality (name_country)
        VALUES ('France')
        RETURNING id INTO nationality_id;
    END IF;

    FOR nationality_item IN
        SELECT *
        FROM (VALUES
            ('Morocco'),
            ('Spain'),
            ('Germany'),
            ('Italy'),
            ('Portugal'),
            ('United Kingdom'),
            ('United States'),
            ('Saudi Arabia'),
            ('Japan'),
            ('China'),
            ('Russia'),
            ('Turkey'),
            ('Netherlands'),
            ('Canada'),
            ('Belgium')
        ) AS v(name_country)
    LOOP
        INSERT INTO nationality (name_country)
        SELECT nationality_item.name_country
        WHERE NOT EXISTS (
            SELECT 1
            FROM nationality
            WHERE lower(name_country) = lower(nationality_item.name_country)
        );
    END LOOP;

    SELECT id INTO english_id
    FROM languages
    WHERE language = 'English'
    LIMIT 1;

    IF english_id IS NULL THEN
        INSERT INTO languages (language, flag)
        VALUES ('English', '🇬🇧')
        RETURNING id INTO english_id;
    END IF;

    UPDATE languages SET flag = '🇬🇧'
    WHERE id = english_id AND flag = '🌐';

    SELECT id INTO french_id
    FROM languages
    WHERE language = 'French'
    LIMIT 1;

    IF french_id IS NULL THEN
        INSERT INTO languages (language, flag)
        VALUES ('French', '🇫🇷')
        RETURNING id INTO french_id;
    END IF;

    UPDATE languages SET flag = '🇫🇷'
    WHERE id = french_id AND flag = '🌐';

    FOR language_item IN
        SELECT *
        FROM (VALUES
            ('Spanish', '🇪🇸'),
            ('German', '🇩🇪'),
            ('Italian', '🇮🇹'),
            ('Portuguese', '🇵🇹'),
            ('Arabic', '🇸🇦'),
            ('Japanese', '🇯🇵'),
            ('Chinese', '🇨🇳'),
            ('Russian', '🇷🇺'),
            ('Turkish', '🇹🇷'),
            ('Dutch', '🇳🇱')
        ) AS v(language, flag)
    LOOP
        INSERT INTO languages (language, flag)
        SELECT language_item.language, language_item.flag
        WHERE NOT EXISTS (
            SELECT 1
            FROM languages
            WHERE lower(language) = lower(language_item.language)
        );

        UPDATE languages
        SET flag = language_item.flag
        WHERE lower(language) = lower(language_item.language)
          AND flag = '🌐';
    END LOOP;

    FOR level_item IN
        SELECT *
        FROM (VALUES
            ('Beginner'),
            ('Intermediate'),
            ('Advanced')
        ) AS v(level_name)
    LOOP
        INSERT INTO lavel_languge ("lavel_Name")
        SELECT level_item.level_name
        WHERE NOT EXISTS (
            SELECT 1
            FROM lavel_languge
            WHERE lower("lavel_Name") = lower(level_item.level_name)
        );
    END LOOP;

    SELECT id INTO level_id
    FROM lavel_languge
    WHERE "lavel_Name" = 'Intermediate'
    LIMIT 1;

    IF level_id IS NULL THEN
        INSERT INTO lavel_languge ("lavel_Name")
        VALUES ('Intermediate')
        RETURNING id INTO level_id;
    END IF;

       FOR item IN
        SELECT *
        FROM (VALUES
            ('Language Exchange', 1::BIGINT, 'Practice languages with other people.', '🌍'),
            ('Swimming',         2::BIGINT, 'Meet people who love the water.', '🏊'),
            ('Football',         4::BIGINT, 'Find teammates for a weekend match.', '⚽'),
            ('Basketball',       8::BIGINT, 'Join pick-up games near you.', '🏀'),
            ('Tennis',          16::BIGINT, 'Look for partners at your level.', '🎾'),
            ('Running',         32::BIGINT, 'Join a group for morning runs.', '🏃'),
            ('Cycling',         64::BIGINT, 'Ride together on weekend routes.', '🚴'),
            ('Gym',            128::BIGINT, 'Find a workout partner.', '🏋️'),
            ('Yoga',           256::BIGINT, 'Stretch and relax with others.', '🧘'),
            ('Padel',          512::BIGINT, 'Make up a team of four.', '🏓'),
            ('Hiking',        1024::BIGINT, 'Explore trails with a group.', '🥾')
        ) AS v(interest_name, value_to_extract, description, icon)
    LOOP
        SELECT id INTO interest_id
        FROM "interests"
        WHERE interest_name = item.interest_name
        LIMIT 1;

        IF interest_id IS NULL THEN
            INSERT INTO "interests" (
                interest_name,
                value_to_extract,
                description,
                icon
            )
            VALUES (
                item.interest_name,
                item.value_to_extract,
                item.description,
                item.icon
            )
            RETURNING id INTO interest_id;

            RAISE NOTICE 'Inserted: % (ID: %)', item.interest_name, interest_id;
        ELSE
            RAISE NOTICE 'Already exists: % (ID: %)', item.interest_name, interest_id;
        END IF;
    END LOOP;

    -- Store the bitwise value for the student inserts below
    SELECT value_to_extract INTO interest_id
    FROM "interests"
    WHERE interest_name = 'Language Exchange'
    LIMIT 1;

    SELECT COALESCE(
        (SELECT id FROM person WHERE email = 'alice@example.com' LIMIT 1),
        (SELECT "FK_person" FROM student WHERE id = 1)
    ) INTO person_one_id;

    IF person_one_id IS NULL THEN
        INSERT INTO person
            ("FirstName", "Last Name", birthday, email, phone_number, fr_nationality, native_language)
        VALUES
            ('Alice', 'Martin', '2000-04-15', 'alice@example.com', '+33100000001', nationality_id, english_id)
        RETURNING id INTO person_one_id;
    END IF;

    SELECT COALESCE(
        (SELECT id FROM person WHERE email = 'bob@example.com' LIMIT 1),
        (SELECT "FK_person" FROM student WHERE id = 2)
    ) INTO person_two_id;

    IF person_two_id IS NULL THEN
        INSERT INTO person
            ("FirstName", "Last Name", birthday, email, phone_number, fr_nationality, native_language)
        VALUES
            ('Bob', 'Smith', '1999-08-20', 'bob@example.com', '+33100000002', nationality_id, french_id)
        RETURNING id INTO person_two_id;
    END IF;

    SELECT COALESCE(
        (SELECT id FROM person WHERE email = 'charlie@example.com' LIMIT 1),
        (SELECT "FK_person" FROM student WHERE id = 3)
    ) INTO person_three_id;

    IF person_three_id IS NULL THEN
        INSERT INTO person
            ("FirstName", "Last Name", birthday, email, phone_number, fr_nationality, native_language)
        VALUES
            ('Charlie', 'Dubois', '2001-11-03', 'charlie@example.com', '+33100000003', nationality_id, english_id)
        RETURNING id INTO person_three_id;
    END IF;

    SELECT id INTO target_one_id
    FROM "info_Target_languge"
    WHERE "FK_Languge" = french_id AND "FK_lavel_languge" = level_id
    LIMIT 1;

    IF target_one_id IS NULL THEN
        INSERT INTO "info_Target_languge" ("FK_Languge", "FK_lavel_languge")
        VALUES (french_id, level_id)
        RETURNING id INTO target_one_id;
    END IF;

    SELECT id INTO target_two_id
    FROM "info_Target_languge"
    WHERE "FK_Languge" = english_id AND "FK_lavel_languge" = level_id
    LIMIT 1;

    IF target_two_id IS NULL THEN
        INSERT INTO "info_Target_languge" ("FK_Languge", "FK_lavel_languge")
        VALUES (english_id, level_id)
        RETURNING id INTO target_two_id;
    END IF;

    SELECT COALESCE(
        (SELECT s.id
         FROM student s
         JOIN person p ON p.id = s."FK_person"
         WHERE p.email = 'alice@example.com'
         LIMIT 1),
        (SELECT id FROM student WHERE id = 1)
    ) INTO student_one_id;

    IF student_one_id IS NULL THEN
        INSERT INTO student
            (join_date, interest, "pathOfImageProfile", "FK_person", "FK_info_Target_languge")
        VALUES
            (CURRENT_DATE, interest_id, '', person_one_id, target_one_id)
        RETURNING id INTO student_one_id;
    END IF;

    SELECT COALESCE(
        (SELECT s.id
         FROM student s
         JOIN person p ON p.id = s."FK_person"
         WHERE p.email = 'bob@example.com'
         LIMIT 1),
        (SELECT id FROM student WHERE id = 2)
    ) INTO student_two_id;

    IF student_two_id IS NULL THEN
        INSERT INTO student
            (join_date, interest, "pathOfImageProfile", "FK_person", "FK_info_Target_languge")
        VALUES
            (CURRENT_DATE, interest_id, '', person_two_id, target_two_id)
        RETURNING id INTO student_two_id;
    END IF;

    SELECT COALESCE(
        (SELECT s.id
         FROM student s
         JOIN person p ON p.id = s."FK_person"
         WHERE p.email = 'charlie@example.com'
         LIMIT 1),
        (SELECT id FROM student WHERE id = 3)
    ) INTO student_three_id;

    IF student_three_id IS NULL THEN
        INSERT INTO student
            (join_date, interest, "pathOfImageProfile", "FK_person", "FK_info_Target_languge")
        VALUES
            (CURRENT_DATE, interest_id, '', person_three_id, target_one_id)
        RETURNING id INTO student_three_id;
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM match_interactions
        WHERE fr_pair1 = student_one_id
          AND fr_pair2 = student_two_id
    ) THEN
        INSERT INTO match_interactions (fr_pair1, fr_pair2)
        VALUES (student_one_id, student_two_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM match_interactions
        WHERE fr_pair1 = student_one_id
          AND fr_pair2 = student_three_id
    ) THEN
        INSERT INTO match_interactions (fr_pair1, fr_pair2)
        VALUES (student_one_id, student_three_id);
    END IF;

    IF NOT EXISTS (
        SELECT 1
        FROM match_interactions
        WHERE fr_pair1 = student_two_id
          AND fr_pair2 = student_three_id
    ) THEN
        INSERT INTO match_interactions (fr_pair1, fr_pair2)
        VALUES (student_two_id, student_three_id);
    END IF;
END $$;

-- The application reads and writes this column for AI suggestion subjects.
ALTER TABLE ai_suggestion_subject
    ADD COLUMN IF NOT EXISTS interactiondate DATE;

WITH desired_suggestions (first_student_id, second_student_id, subject) AS (
    VALUES
        (1, 2, 'Programming and English'),
        (1, 3, 'Travel and languages'),
        (2, 3, 'Football and French')
), matching_interactions AS (
    SELECT mi.id, desired.subject
    FROM desired_suggestions desired
    JOIN match_interactions mi
        ON mi.fr_pair1 = desired.first_student_id
       AND mi.fr_pair2 = desired.second_student_id
)
INSERT INTO ai_suggestion_subject
    (fr_match_interactions, suggested_subject, interactiondate)
SELECT matching.id, matching.subject, CURRENT_DATE
FROM matching_interactions matching
WHERE NOT EXISTS (
    SELECT 1
    FROM ai_suggestion_subject existing
    WHERE existing.fr_match_interactions = matching.id
      AND existing.suggested_subject = matching.subject
);
