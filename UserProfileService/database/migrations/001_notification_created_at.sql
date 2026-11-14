BEGIN;

-- Older database volumes may predate the notification table.
CREATE TABLE IF NOT EXISTS "notification" (
    "id" BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "userid" BIGINT NOT NULL,
    "type" TEXT NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT FALSE,
    "callerId" BIGINT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "notification_userid_foreign"
        FOREIGN KEY ("userid") REFERENCES "student" ("id"),
    CONSTRAINT "notification_caller_id_foreign"
        FOREIGN KEY ("callerId") REFERENCES "student" ("id")
);

ALTER TABLE "notification"
    ADD COLUMN IF NOT EXISTS "created_at" TIMESTAMPTZ;

-- Original creation times are unknown; use this transaction's start time.
-- Preserve any timestamps already recorded, including on migration reruns.
UPDATE "notification"
SET "created_at" = CURRENT_TIMESTAMP
WHERE "created_at" IS NULL;

ALTER TABLE "notification"
    ALTER COLUMN "created_at" SET DEFAULT CURRENT_TIMESTAMP,
    ALTER COLUMN "created_at" SET NOT NULL;

CREATE INDEX IF NOT EXISTS notification_userid_created_at_id_idx
    ON "notification" ("userid", "created_at" DESC, "id" DESC);

COMMIT;
