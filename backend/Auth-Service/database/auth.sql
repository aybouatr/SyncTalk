-- Column names match the existing auth_db schema, including gmail.
-- This script is run only against auth_db, never the profile database.
CREATE TABLE IF NOT EXISTS refresh_token (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    token_hash VARCHAR(512) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    expires_at TIMESTAMPTZ NOT NULL,
    revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS auth_student (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    gmail VARCHAR(320) NOT NULL UNIQUE,
    password_hash VARCHAR(512) NOT NULL,
    fk_refresh_token BIGINT
);

\ir auth-registration-state.sql
\ir auth-google.sql
