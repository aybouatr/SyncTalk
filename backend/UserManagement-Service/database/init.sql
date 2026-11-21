CREATE TABLE "nationality" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "name_country" VARCHAR(255) NOT NULL
);

ALTER TABLE "nationality"
    ADD PRIMARY KEY ("id");

CREATE TABLE "languages" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "language" VARCHAR(255) NOT NULL,
    "flag" VARCHAR(16) NOT NULL DEFAULT '🌐'
);

ALTER TABLE "languages"
    ADD PRIMARY KEY ("id");

CREATE TABLE "scheduled_sessions" (
    "id" UUID DEFAULT gen_random_uuid(),
    "user_a" BIGINT NOT NULL,
    "user_b" BIGINT NOT NULL,
    "start_at" TIMESTAMPTZ NOT NULL,
    "duration_minutes" INTEGER NOT NULL DEFAULT 7,
    "status" TEXT NOT NULL DEFAULT 'pending',
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
    "actual_started_at" TIMESTAMPTZ,
    "actual_ended_at" TIMESTAMPTZ,
    "speaking_seconds" INTEGER NOT NULL DEFAULT 0
);

ALTER TABLE "scheduled_sessions"
    ADD PRIMARY KEY ("id");

ALTER TABLE "scheduled_sessions"
    ADD CONSTRAINT "scheduled_sessions_check"
    CHECK ("user_a" <> "user_b");

ALTER TABLE "scheduled_sessions"
    ADD CONSTRAINT "scheduled_sessions_student_ids_check"
    CHECK (
        "user_a" BETWEEN 1 AND 9007199254740991
        AND "user_b" BETWEEN 1 AND 9007199254740991
    );

ALTER TABLE "scheduled_sessions"
    ADD CONSTRAINT "scheduled_sessions_duration_minutes_check"
    CHECK ("duration_minutes" = 7);

ALTER TABLE "scheduled_sessions"
    ADD CONSTRAINT "scheduled_sessions_status_check"
    CHECK ("status" IN ('pending', 'confirmed', 'declined', 'cancelled', 'started', 'missed', 'completed'));

ALTER TABLE "scheduled_sessions"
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

CREATE INDEX scheduled_sessions_user_a_idx
    ON "scheduled_sessions" ("user_a", "start_at");

CREATE INDEX scheduled_sessions_user_b_idx
    ON "scheduled_sessions" ("user_b", "start_at");

CREATE INDEX scheduled_sessions_live_idx
    ON "scheduled_sessions" ("start_at")
    WHERE "status" IN ('pending', 'confirmed');

CREATE TABLE "lavel_languge" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "lavel_Name" VARCHAR(255) NOT NULL
);

ALTER TABLE "lavel_languge"
    ADD PRIMARY KEY ("id");

CREATE TABLE "interests" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "interest_name" VARCHAR(255) NOT NULL,
    "value_to_extract" BIGINT NOT NULL,
    "description" TEXT,
    "icon" TEXT
);

ALTER TABLE "interests"
    ADD PRIMARY KEY ("id");

CREATE TABLE "person" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "FirstName" VARCHAR(255) NOT NULL,
    "Last Name" VARCHAR(255) NOT NULL,
    "birthday" DATE NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "phone_number" VARCHAR(255) NOT NULL,
    "fr_nationality" BIGINT NOT NULL,
    "native_language" BIGINT NOT NULL
);

ALTER TABLE "person"
    ADD PRIMARY KEY ("id");

CREATE TABLE "info_Target_languge" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "FK_Languge" BIGINT NOT NULL,
    "FK_lavel_languge" BIGINT NOT NULL
);

ALTER TABLE "info_Target_languge"
    ADD PRIMARY KEY ("id");

CREATE TABLE "student" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "auth_student_id" BIGINT UNIQUE,
    "join_date" DATE NOT NULL,
    "FK_person" BIGINT NOT NULL,
    "interest" BIGINT NOT NULL,
    "pathOfImageProfile" VARCHAR(255) NOT NULL,
    preferredtopicstodiscuss TEXT,
    "FK_info_Target_languge" BIGINT NOT NULL
);

ALTER TABLE "student"
    ADD PRIMARY KEY ("id");

CREATE TABLE "notification" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "userid" BIGINT NOT NULL,
    "type" TEXT NOT NULL,
    "session_id" UUID,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT FALSE,
    "callerId" BIGINT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE "notification"
    ADD CONSTRAINT "notification_session_id_fkey"
    FOREIGN KEY ("session_id")
    REFERENCES "scheduled_sessions" ("id") ON DELETE SET NULL;

ALTER TABLE "notification"
    ADD PRIMARY KEY ("id");

CREATE INDEX notification_userid_created_at_id_idx
    ON "notification" ("userid", "created_at" DESC, "id" DESC);

ALTER TABLE "notification"
    ADD CONSTRAINT "notification_session_recipient_type_key"
    UNIQUE ("session_id", "userid", "type");

CREATE TABLE "feedbackforstudent" (
    "id" SERIAL PRIMARY KEY,
    "student_id" INTEGER NOT NULL UNIQUE,
    "content" TEXT
);

CREATE TABLE "match_interactions" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "fr_pair1" BIGINT NOT NULL,
    "fr_pair2" BIGINT NOT NULL,
    "date_matched" TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE "match_interactions"
    ADD PRIMARY KEY ("id");

ALTER TABLE "person"
    ADD CONSTRAINT "person_fr_nationality_foreign"
    FOREIGN KEY ("fr_nationality")
    REFERENCES "nationality" ("id");

ALTER TABLE "person"
    ADD CONSTRAINT "person_native_language_foreign"
    FOREIGN KEY ("native_language")
    REFERENCES "languages" ("id");

ALTER TABLE "student"
    ADD FOREIGN KEY ("FK_person")
    REFERENCES "person" ("id");

ALTER TABLE "student"
    ADD CONSTRAINT "student_fk_info_target_languge_foreign"
    FOREIGN KEY ("FK_info_Target_languge")
    REFERENCES "info_Target_languge" ("id");

ALTER TABLE "notification"
    ADD CONSTRAINT "notification_userid_foreign"
    FOREIGN KEY ("userid")
    REFERENCES "student" ("id");

ALTER TABLE "notification"
    ADD CONSTRAINT "notification_caller_id_foreign"
    FOREIGN KEY ("callerId")
    REFERENCES "student" ("id");

ALTER TABLE "info_Target_languge"
    ADD CONSTRAINT "info_target_languge_fk_languge_foreign"
    FOREIGN KEY ("FK_Languge")
    REFERENCES "languages" ("id");

ALTER TABLE "info_Target_languge"
    ADD CONSTRAINT "info_target_languge_fk_lavel_languge_foreign"
    FOREIGN KEY ("FK_lavel_languge")
    REFERENCES "lavel_languge" ("id");

ALTER TABLE "match_interactions"
    ADD CONSTRAINT "match_interactions_fr_pair1_foreign"
    FOREIGN KEY ("fr_pair1")
    REFERENCES "student" ("id");

ALTER TABLE "match_interactions"
    ADD CONSTRAINT "match_interactions_fr_pair2_foreign"
    FOREIGN KEY ("fr_pair2")
    REFERENCES "student" ("id");