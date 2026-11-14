# Database for notification integration

`init.sql` and `seed.sql` were originally copied from
`origin/feature/UserManagementService`, commit
`9e76b0df3c886bb72b2e6402b5bf41cb4ba362e2`.
They provide the user-profile schema and demo data, not a copy of anyone's
running database. `init.sql` now also includes the notification timestamp and
index described below. `compose.yaml` is a standalone local development setup.

From the repository root, start PostgreSQL 16:

```bash
docker compose -f UserProfileService/database/compose.yaml up -d --wait
```

For a notification service running on your host, use:

```text
DATABASE_URL=postgresql://postgres:REDACTED_DB_PASSWORD@localhost:5433/userprofiledb
```

These credentials are for local development. For a notification container,
connect it to the `notification-database_default` network and use hostname
`postgres` and port `5432` instead of `localhost:5433`.

Inspect the seeded users:

```bash
docker compose -f UserProfileService/database/compose.yaml exec postgres \
  psql -U postgres -d userprofiledb \
  -c 'SELECT s.id, p.email FROM student s JOIN person p ON p.id = s."FK_person";'
```

User IDs are `student.id` (`BIGINT`). The schema includes people, students,
friends, matches, conversations, messages, and a `notification` table.
Notification Service does not yet implement notification persistence.

The schema runs before the seed, only when the database volume is first
initialized. This setup uses its own volume. Stop it while retaining data with:

```bash
docker compose -f UserProfileService/database/compose.yaml down
```

## Database expected changes

The SQL files now include the changes below. They take effect when initializing
a fresh database or applying the migration to an existing database; editing
these files or restarting PostgreSQL does not update an existing volume.
Notification Service persistence and API endpoints remain separate work.

### Fresh databases: `init.sql`

The existing notification fields and foreign keys are retained. The table gains
`created_at` as `TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP`, allowing an
explicit API timestamp or a database-generated default. The index supports
filtering by `userid` and sorting newest first, with `id` breaking timestamp ties.
The notification definition and index in `init.sql` are:

```sql
CREATE TABLE "notification"(
    "id" BIGINT GENERATED ALWAYS AS IDENTITY,
    "userid" BIGINT NOT NULL,
    "type" TEXT NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "description" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT FALSE,
    "callerId" BIGINT,
    "created_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE "notification"
    ADD PRIMARY KEY("id");

CREATE INDEX notification_userid_created_at_id_idx
    ON "notification" ("userid", "created_at" DESC, "id" DESC);
```

The existing foreign key declarations later in `init.sql` still link `userid`
and optional `callerId` to `student.id`.

### Existing databases: `migrations/001_notification_created_at.sql`

The migration runs in one transaction and can be rerun. It creates the table
with its foreign keys if missing, or extends the existing table without
removing notifications. Rows without a timestamp receive the migration
transaction's start time because their actual creation time is unknown.
Existing non-null timestamps are preserved.

```sql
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
```

With PostgreSQL running, apply the migration from the repository root:

```bash
docker compose -f UserProfileService/database/compose.yaml exec -T postgres \
  psql -U postgres -d userprofiledb -v ON_ERROR_STOP=1 \
  < UserProfileService/database/migrations/001_notification_created_at.sql
```

Keep the existing database volume. The migration expects the user-profile
schema, including `student`, to exist already. `seed.sql` needs no changes.

To inspect the resulting columns, defaults, foreign keys, and index:

```bash
docker compose -f UserProfileService/database/compose.yaml exec -T postgres \
  psql -U postgres -d userprofiledb -c '\d notification'
```

Validation should cover fresh initialization, migration of an existing table
with notifications, migration when the table is absent, and a second migration
run. Check that existing data and timestamps are preserved, new rows default
to `read = false` and receive a timestamp, and both foreign keys still reject
unknown student IDs.
