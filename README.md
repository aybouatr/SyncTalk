# ft_transcendence

> TODO: Write 2-3 sentences here. What does the app do, and who uses it?
> Example: "ft_transcendence is a ___ that lets ___ do ___."

The project is split into a **frontend**, an **API gateway**, and **backend microservices**.
Docker Compose runs everything together.

---

## Architecture

```
                    ┌────────────────────────┐
  Browser ─────────▶│  frontend (nginx)      │  :8080  serves the built web app
                    └───────────┬────────────┘
                                │ API calls
                                ▼
                    ┌────────────────────────┐
                    │  api-gateway (nginx)   │  :5000  single entry point to the backend
                    └───────────┬────────────┘
                                │ routes by URL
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
| `frontend` | nginx + built frontend | 8080 | Serves the web app |
| `api-gateway` | nginx | 5000 | Reverse proxy for all backend APIs |
| `auth-service` | ASP.NET Core | internal (8080) | Authentication, issues JWT tokens |
| `user-profile-service` | ASP.NET Core | internal (8080) | User profile data |
| `postgres` | PostgreSQL 16 | 5433 | Databases for both services |

---

## The two nginx servers

This project uses nginx **twice**, for two different jobs.

### 1. Frontend nginx (`frontend`)

**Job: web server for static files.**

- The frontend is built into static files (HTML, CSS, JS).
- nginx serves these files to the browser on port `8080`.
- It is small, fast, and made for production, so we do not ship a dev server.
- Config: `frontend/nginx.conf` (TODO: check the real path)

> TODO: Confirm in your config:
> - Does it fall back to `index.html` for client-side routes (`try_files`)?
> - Does it proxy `/api` to the gateway, or does the browser call the gateway directly?

### 2. Backend nginx (`api-gateway`)

**Job: reverse proxy and single front door for the backend.**

- The browser talks only to the gateway (port `5000`), never to the .NET services directly.
- The gateway forwards each request to the right service based on the URL.
- Why we added it:
  - One public address instead of many.
  - Internal services stay hidden inside `backend-network`.
  - One central place for CORS, headers, rate limiting, and later HTTPS.
- Config: `infra/nginx/nginx.conf` (TODO: check the real path)

> TODO: Add your real routes, for example:
>
> | URL prefix | Forwarded to |
> |---|---|
> | `/auth/` | `auth-service:8080` |
> | `/users/` | `user-profile-service:8080` |

---

## Folder structure

```
.
├── frontend/                      # Frontend source + Dockerfile (served by nginx)
├── backend/
│   ├── Auth-Service/              # ASP.NET Core auth API
│   │   ├── AuthService.Api/       # API project + Dockerfile
│   │   ├── database/              # SQL init scripts for auth_db
│   │   └── Keys/                  # private.pem / public.pem (JWT keys, do NOT commit)
│   └── UserManagement-Service/    # ASP.NET Core user profile API
│       └── database/              # SQL init, seed, and migration scripts
└── infra/
    ├── nginx/                     # API gateway config + Dockerfile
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
   - API gateway: http://localhost:5000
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

- `backend-network`: private network for the backend services and the database.
- `frontend-network`: network shared by the frontend and the services it needs to reach.

---

## Troubleshooting

- **Services start before the database is ready:** check the `postgres` healthcheck with `docker compose ps`.
- **SQL changes are ignored:** init scripts only run on a fresh volume. Use `docker compose down -v`.
- **401 errors:** check that both services mount the same key pair.