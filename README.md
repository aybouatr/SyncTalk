# Notification and Presence Integration

> TODO: Write 2-3 sentences here. What does the app do, and who uses it?
> Example: "ft_transcendence is a ___ that lets ___ do ___."

The project is split into a **frontend**, a single **nginx** server, and **backend microservices**.
Docker Compose runs everything together.

---

## Architecture

```
                    ┌────────────────────────┐
  Browser ─────────▶│  nginx                 │  :8080  serves the web app + routes /api
                    └───────────┬────────────┘
                                │ routes /api by URL
                                ▼
                    ┌────────────────────────┐
                    │  auth-service (.NET)   │  login, JWT, Google sign-in
                    └───────────┬────────────┘
                                │ HTTP
                                ▼
                    ┌────────────────────────┐
                    │ user-profile-service   │  user profiles, feedback, languages
                    │ (.NET)                 │
                    └───────────┬────────────┘
                                ▼
                    ┌────────────────────────┐
                    │  postgres 16           │  auth_db + userprofiledb
                    └────────────────────────┘
```

---

## Services

| Service | Technology | Host port | Role |
|---|---|---|---|
| `nginx` | nginx + built frontend | 8080 | Serves the web app and proxies `/api` to the backend |
| `auth-service` | ASP.NET Core | 5001 | Authentication, issues JWT tokens |
| `user-profile-service` | ASP.NET Core | 5155 | User profile data |
| `postgres` | PostgreSQL 16 | 5433 | Databases for both services |

---

## The nginx server

One nginx server (`nginx`) does both jobs:

- **Static files:** the frontend is built into static files (HTML, CSS, JS) inside the nginx image
  (multi-stage build) and served on port `8080`. Unknown paths fall back to `index.html` so
  client-side routes work.
- **Reverse proxy:** the browser calls `/api/...` on the same origin, and nginx forwards each
  request to the right service. The .NET services stay inside `backend-network`.
- Config: `devops/nginx/nginx.conf`
- Dockerfile: `frontend/Dockerfile` (builds the frontend and serves it with nginx; pulls the config via the `nginx` build context)

| URL prefix | Forwarded to |
|---|---|
| `/api/auth/` | `auth-service:8080` |
| `/api/` | `user-profile-service:8080` |
| `/health` | answered by nginx |
| everything else | static frontend files |

---

## Folder structure

```
.
├── frontend/                      # Frontend source + Dockerfile (built and served by nginx)
├── backend/
│   ├── Auth-Service/              # ASP.NET Core auth API
│   │   ├── AuthService.Api/       # API project + Dockerfile
│   │   ├── database/              # SQL init scripts for auth_db
│   │   └── Keys/                  # private.pem / public.pem (JWT keys, do NOT commit)
│   └── UserManagement-Service/    # ASP.NET Core user profile API
│       └── database/              # SQL init, seed, and migration scripts
└── infra/
    ├── nginx/                     # nginx config + Dockerfile (frontend + API routing)
    └── ...                        # docker-compose.yml (TODO: check the real path)
```

> TODO: Adjust this tree to match your real project (`tree -L 2`).

---

## Authentication

- `auth-service` signs JWT tokens with a **private key**.
- `user-profile-service` only verifies tokens with the **public key**.
- Keys are passed to the containers as Docker **secrets**, not baked into images.
- Google sign-in is supported through `Google__ClientId`.

---

## Database

- One PostgreSQL container hosts the databases for both services.
- SQL files in `database/` folders run automatically the **first time** the volume is created (`/docker-entrypoint-initdb.d`).
- Data is stored in the `postgres_data` volume.
- To re-run the init scripts, remove the volume: `docker compose down -v`

---

## Run locally

**Requirements:** Docker and Docker Compose.

1. Generate the JWT keys (once):
   ```bash
   openssl genrsa -out backend/Auth-Service/Keys/private.pem 2048
   openssl rsa -in backend/Auth-Service/Keys/private.pem -pubout -out backend/Auth-Service/Keys/public.pem
   ```
2. (Optional) Set your Google client ID:
   ```bash
   export GOOGLE_CLIENT_ID=your-client-id
   ```
3. Start everything:
   ```bash
   docker compose up --build
   ```
4. Open:
   - App: http://localhost:8080
   - Authentication Swagger: http://localhost:5001/swagger/index.html
   - User profile Swagger: http://localhost:5155/swagger/index.html
   - Postgres (from your machine): `localhost:5433`

> TODO: Replace the `docker compose` command with the correct folder and `-f` path if needed.

---

## Configuration

| Variable | Used by | Purpose |
|---|---|---|
| `GOOGLE_CLIENT_ID` | auth-service | Google sign-in |
| `Jwt__PrivateKeyPath` | auth-service | Path to the private key secret |
| `Jwt__PublicKeyPath` | auth-service, user-profile-service | Path to the public key secret |
| `ConnectionStrings__*` | both services | Database connection |
| `UserProfileService__BaseUrl` | auth-service | Internal URL of the profile service |

> **Warning:** The database password in `docker-compose.yml` (`postgres`/`postgres`) is for **local development only**. Never use it in production.

---

## Networks

- `backend-network`: network shared by nginx, the backend services, and the database.

---

## Troubleshooting

- **Services start before the database is ready:** check the `postgres` healthcheck with `docker compose ps`.
- **SQL changes are ignored:** init scripts only run on a fresh volume. Use `docker compose down -v`.
- **401 errors:** check that both services mount the same key pair.
