# User Profile Service

## Current Microservice Architecture

NGINX is the only public HTTP entry point in the Docker Compose setup:

```text
Client -> NGINX :5000 -> Auth Service or User Profile Service
												 |
												 +-> Matching Service (future)
												 `-> Schedule Service (future)
```

The gateway configuration is in `ApiGateway/nginx.conf`. Public authentication
requests are routed to `auth-service`:

```text
POST /api/auth/register
```

Registration validates the profile fields and password, then reuses the
existing StudentService/Data-layer insert path. The older profile registration
route remains for compatibility but should not be used by new clients.

```text
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
```

All other `/api/...` requests use NGINX `auth_request` and call:

```text
GET http://auth-service:8080/internal/verify
```

The verification endpoint is internal to the Docker network. NGINX forwards
the client's `Authorization: Bearer ...` header to it. Auth returns `204` for
a valid JWT and `401` for a missing, expired, malformed, or invalid token.
If Auth is unavailable, NGINX fails closed and does not forward the protected
request.

The Auth service currently reuses `UserProfileService.Business` and
`UserProfileService.Data`, so the existing database schema continues to work
during this migration. A later step should give Auth its own database and move
password and refresh-token tables out of the profile database.

Authentication and authorization remain separate:

- Auth verifies identity and creates RS256 JWTs.
- Auth validates the JWT once through NGINX `auth_request`.
- NGINX forwards verified `X-User-Id`, `X-User-Email`, and `X-User-Role`
	headers to business services.
- The profile service creates `HttpContext.User` from those internal headers
	and performs authorization and ownership checks.
- Business services enforce roles and resource ownership.
- `StudentOwnerOrAdminHandler` prevents a valid Student token from accessing
	another student's resource.

Only Auth receives `private.pem` through a Docker secret. Profile and future
Matching/Schedule services need only `public.pem`. Services in C#, Node.js,
Python, or Go can validate the same RS256 token when they use the same issuer,
audience, algorithm, and claim names.

The profile service is not published to a host port in Compose. Use the gateway
at `http://localhost:5000`; internal service names such as
`user-profile-service:8080` work only on the Docker network.

The User Profile Service is a .NET 8 Web API for managing student profiles and
profile-related reference data such as nationalities and interests. It uses
PostgreSQL for persistence and exposes an interactive Swagger UI in development.

## Technology Stack

- .NET 8 and ASP.NET Core Web API
- PostgreSQL 16
- Npgsql for PostgreSQL access
- Swashbuckle for OpenAPI and Swagger UI
- Docker Compose for local API and database development

## Project Architecture

The solution is organized into layers. Each layer has one main responsibility
and depends on the layer below it:

```mermaid
flowchart TD
		Client[Browser or API client]
		API[UserProfileService.Api\nControllers and HTTP responses]
		Business[UserProfileService.Business\nBusiness models and application rules]
		Data[UserProfileService.Data\nDTOs, Active Record classes and SQL]
		DB[(PostgreSQL)]

		Client --> API --> Business --> Data --> DB
```

### 1. API layer

Location: `UserProfileService.Api`

The API layer is the HTTP entry point. Controllers receive requests, validate
basic input, call the Business layer, and translate results into HTTP responses
such as `200 OK`, `400 Bad Request`, or `404 Not Found`.

Examples:

- `StudentProfileController` exposes profile CRUD-style endpoints under
	`api/Profile`.
- `InterestController` exposes interest lookup, listing, and creation endpoints.
- `NationalityController` exposes nationality lookup, listing, and creation
	endpoints.

`Program.cs` registers MVC controllers and Swagger, then maps the controllers.
Swagger is enabled when `ASPNETCORE_ENVIRONMENT=Development`.

### 2. Business layer

Location: `UserProfileService.Business`

This layer contains application-facing models and operations. It keeps HTTP
controllers from needing to know how database rows are read or written.

For example, `StudentService`:

- loads a `StudentDTO` from the Data layer;
- converts it to `StudentResponseDTO` for the API;
- applies profile update rules;
- validates related language and language-level values;
- calls `Save()` or `Delete()` when persistence is needed.

### 3. Data layer

Location: `UserProfileService.Data`

The Data layer owns database access. It contains:

- entity and DTO classes;
- SQL statements executed through Npgsql;
- database connection settings;
- Active Record-style methods such as `GetStudentById`, `GetAllInterests`,
	`AddNewNationality`, `Save`, and `Delete`.

### 4. Database layer

Location: `database/init.sql`

The PostgreSQL schema contains tables for people, students, languages,
interests, nationalities, match interactions, conversations, messages, and AI
suggestion subjects. Foreign keys describe relationships between these tables.

## Active Record Pattern

This project uses a lightweight Active Record pattern in the Data layer.

In Active Record, an object represents a database record and contains the
operations needed to load, insert, update, or delete that record. In this
project, those operations are implemented as methods on the data classes or as
static methods associated with them.

Typical flow:

```text
StudentProfileController
				|
				v
StudentService.Find(id)
				|
				v
Student.GetStudentById(id)
				|
				v
SQL query executed with Npgsql
				|
				v
StudentService.Save() -> Student.UpdateStudent(...)
```

Examples from the codebase:

- `Nationality.GetNationalityById(id, out dto)` reads one row.
- `Interests.GetAllInterests(out dtos)` reads a collection of rows.
- `StudentService.Find(id)` loads a student and wraps it in a business object.
- `StudentService.Save()` chooses the insert or update operation based on the
	object's mode.
- `StudentService.Delete(id)` removes a student through the Data layer.

### Why Active Record is used

- It is direct and easy to follow for CRUD-oriented functionality.
- SQL stays close to the data model and is easy to inspect.
- The project avoids introducing a larger ORM or repository abstraction for a
	relatively small service.
- It is useful for a service whose main responsibility is reading and updating
	profile records.

### Trade-offs

Active Record also couples persistence code to the model classes. That can make
complex queries, unit testing, transactions, and business rules harder to
separate. If the service grows, a repository or query-service abstraction could
be introduced gradually, while keeping the current controller contract stable.

## Running with Docker Compose

### Prerequisites

- Docker Engine
- Docker Compose v2 (`docker compose`)

From this directory:

```bash
cd UserProfileService
docker compose up --build
```

Compose starts:

| Service | Container port | Host port |
| --- | ---: | ---: |
| Auth service | `8080` | internal only |
| API | `8080` | internal only |
| PostgreSQL | `5432` | `5433` |

The database schema is initialized from `database/init.sql` and development
records are inserted from `database/seed.sql` the first time the PostgreSQL
volume is created. The seed is safe to run more than once and creates two demo
students (`alice` and `bob`) plus their reference data and match. The public
API is available through the gateway at:

- Gateway: http://localhost:5000

The profile Swagger UI is not exposed by Compose. Run the profile API locally
or add a temporary development-only port when debugging Swagger.

To stop the services:

```bash
docker compose down
```

To stop the services and remove the persisted database volume:

```bash
docker compose down -v
```

On a new computer, `docker compose up --build` creates a new database volume
and automatically runs both SQL files. If the database volume already exists,
PostgreSQL does not rerun initialization scripts. Apply the seed manually to
an existing development database with:

```bash
docker compose exec postgres psql -U postgres -d userprofiledb \
	-f /docker-entrypoint-initdb.d/seed.sql
```

### Moving real data to another computer

The seed contains demo records only. To move your current database, create a
backup before changing computers:

```bash
docker compose exec -T postgres pg_dump -U postgres -d userprofiledb > userprofiledb.sql
```

Copy `userprofiledb.sql` to the new computer, start PostgreSQL with
`docker compose up -d postgres`, then restore it:

```bash
cat userprofiledb.sql | docker compose exec -T postgres psql -U postgres -d userprofiledb
```

Do not run `docker compose down -v` before making this backup. The `-v` option
deletes the local PostgreSQL volume and all data stored in it.

### Important connection-string note

The connection string is defined in
`UserProfileService.Data/Database/DbConnectionFactory.cs`.

For Docker API execution, use:

```text
Host=postgres;Port=5432;Database=userprofiledb;Username=postgres;Password=REDACTED_DB_PASSWORD
```

For the host-run manual test, comment the Docker value and uncomment:

```text
Host=localhost;Port=5433;Database=userprofiledb;Username=postgres;Password=REDACTED_DB_PASSWORD
```

The Docker hostname `postgres` works only inside the Compose network. The
manual test runs on the host, so it must use `localhost` and the exposed host
port `5433`.

## Running Locally with the .NET CLI

Make sure PostgreSQL is running and that the connection string used by the Data
layer points to the database. Then run:

```bash
dotnet restore UserProfileService.sln
dotnet build UserProfileService.Api/UserProfileService.Api.csproj
dotnet run --project UserProfileService.Api/UserProfileService.Api.csproj
```

The default local URL depends on `Properties/launchSettings.json`. When the API
is configured for port `5002`, open:

```text
http://localhost:5002/swagger/index.html
```

## Using Swagger in the Browser

1. Start the service with Docker Compose or `dotnet run`.
2. Open http://localhost:5002/swagger/index.html in a browser.
3. Expand a controller, for example `StudentProfile` or `Interest`.
4. Expand an endpoint and select **Try it out**.
5. Enter query, path, or JSON body values as requested by the endpoint.
6. Select **Execute**.
7. Inspect the request URL, response status, response body, and response headers.

Swagger is an API client generated from the controller metadata. It does not
replace the database: read and write operations still require PostgreSQL to be
running and populated with compatible data.

Useful current routes include:

| Method | Route | Purpose |
| --- | --- | --- |
| `GET` | `/api/Profile` | List students |
| `GET` | `/api/Profile/{id}` | Get one student |
| `PUT` | `/api/Profile/{id}` | Update a student |
| `DELETE` | `/api/Profile/{id}` | Delete a student |
| `GET` | `/api/Interest/GetAllInterests` | List interests |
| `GET` | `/api/Interest/GetInterestByName?name=...` | Find an interest |
| `GET` | `/api/NationalityController/GetAllNationalities` | List nationalities |
| `GET` | `/api/NationalityController/GetNationalityById?id=1` | Find a nationality |

The exact operation names and request schemas shown in Swagger are the source
of truth because they are generated from the current controllers.

## Testing

### Build verification

```bash
dotnet build UserProfileService.Api/UserProfileService.Api.csproj
```

### Manual integration test

The `UserProfileService.ManualTests` project is a console program that exercises
the data/business flow for match interactions and AI suggestion subjects. With
PostgreSQL running on `localhost:5433`, run:

```bash
dotnet run --project UserProfileService.ManualTests/UserProfileService.ManualTests.csproj
```

It demonstrates reading a match interaction, creating a suggestion subject,
updating it, querying it, and deleting it.

### Automated tests

The solution currently contains the API, Business, and Data projects. No
automated test project is present in the repository yet, so the solution-level
test command completes without discovering test cases:

```bash
dotnet test UserProfileService.sln
```

## Troubleshooting

- **Swagger returns a connection/database error:** verify PostgreSQL is healthy
	with `docker compose ps` and check the connection-string note above.
- **Port `5002` is already in use:** stop the conflicting process or change the
	left side of `5002:8080` in `docker-compose.yml`.
- **Schema or seed changes do not appear:** initialization scripts run only when
	PostgreSQL first creates its volume. Use the manual seed command above for
	seed changes, or recreate the volume with `docker compose down -v`. Recreating
	the volume deletes local database data.

## Repository Layout

```text
UserProfileService/
├── database/init.sql
├── UserProfileService.Api/
│   ├── Controllers/
│   └── Program.cs
├── UserProfileService.Business/
│   └── Services/
├── UserProfileService.Data/
│   ├── Database/
│   └── Entities/
├── UserProfileService.ManualTests/
├── Dockerfile
├── Dockerfile.dev
├── docker-compose.yml
└── UserProfileService.sln
```
