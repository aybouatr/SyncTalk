-- Safe demo data for a new development database.
-- Every insert is guarded so this file can be run more than once.

DO $$
DECLARE
    nationality_id BIGINT;
    english_id BIGINT;
    french_id BIGINT;
    level_id BIGINT;
    interest_id BIGINT;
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
END $$;
