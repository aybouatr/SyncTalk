-- PostgreSQL runs this file once when initializing a new Compose volume.
SELECT 'CREATE DATABASE auth_db'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'auth_db')\gexec
\connect auth_db
\ir /docker-entrypoint-initdb.d/auth/auth.sql
