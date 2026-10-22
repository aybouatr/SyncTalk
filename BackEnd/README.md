# Backend Services

Authentication and profile management live in separate service folders:
`Auth-Service/` contains the auth API, business and data projects, and
`UserManagement-Service/` contains the profile API, business and data projects.
`BackEnd.sln`, Docker Compose, the gateway and integration tests are shared.
All paths and commands below are relative to `BackEnd/` unless stated otherwise.

For a code-based explanation of the layers, design patterns, gateway findings
and team integration contracts, read [the architecture review](ARCHITECTURE_REVIEW.md).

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

Registration accepts `email`, `password`, and all student profile fields in one
request. Auth saves the credentials in `auth_db`, then calls the profile service
over HTTP at `POST /internal/profiles` to save the profile in `userprofiledb`.
The password must have at least eight characters and at most 72 UTF-8 bytes;
the HTTP field `email` maps to the existing auth column `gmail`. Only Auth
handles password hashing and credentials.

A successful registration returns `201 Created` with
`{"id": authAccountId, "profileId": studentProfileId}`. The profile stores the
auth account ID in `student.auth_student_id`; profile IDs and account IDs can be
different. Ownership checks use this link. Registration creates no tokens;
login returns the access token and refresh token afterward.

If profile input is invalid, registration returns `400 Bad Request` and no
completed account is created. The pending identity is preserved; correct the
profile fields and retry with the same credentials. If the profile service is unavailable, it returns
`503 Service Unavailable`; the credentials stay pending and cannot log in.
Retry the same full registration request with the same email and password to
complete it safely. A duplicate email for a completed registration returns
`409 Conflict`. `POST /api/auth/register` is the sole public registration
endpoint. The profile API exposes public read, update and delete operations;
it owns profile creation through the internal `POST /internal/profiles`
endpoint called by Auth.

```text
POST /api/auth/login
POST /api/auth/refresh
POST /api/auth/logout
PATCH /api/auth/password (requires a Bearer token)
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

Auth uses only its own projects and database:

```text
AuthService.Api -> AuthService.Busniss -> AuthService.Data -> auth_db
UserProfileService.Api -> UserProfileService.Business -> UserProfileService.Data -> userprofiledb
```

The existing `AuthService.Busniss` project spelling is preserved. Auth's API
references both its business and data projects. Controllers have parameterless
constructors and call static business helpers directly, following the style of
`LevelLanguage`. For example, `AuthController` calls
`AuthenticationService.RegisterAsync(...)`, which calls static Auth Data
helpers. The profile projects have no auth
business logic, credentials DTOs, refresh-token SQL, or password-change endpoint.

At startup, Auth's `Program.cs` reads configuration into static
`AuthService.Busniss.Settings.AuthSettings` and sets
`AuthService.Data.Database.SettingDataAccessConnectionString.ConnectionString`.
Data helpers create and dispose `NpgsqlConnection` objects as needed; Npgsql's
built-in connection pooling remains enabled. `ProfileRegistrationClient` owns
a shared `HttpClient` created directly with `new HttpClient(...)`.
`ProfileProvisioningService` is also static. There are no application
`AddScoped`, `AddSingleton`, `AddTransient`, or `AddHttpClient` registrations and
no application services passed into controller constructors.

ASP.NET Core still uses its required framework registrations, including
`AddControllers`, Swagger, `AddAuthentication`, and `AddAuthorization`.
`PendingRegistration` has a conventional constructor because it holds an
operation's connection and transaction; Data code creates it directly and the
caller disposes it after the operation.

Auth starts in a conventional `Program.Main` method. Its DTOs are ordinary
classes with `get`/`set` properties and conventional constructors where needed.
The code uses braced namespaces and explicit `using`/`await using` scopes for
resources. Database and HTTP operations retain `async`/`await`; asynchronous
I/O is independent of dependency injection.

The auth schema uses these exact column names after the registration-state
migration:

| Table | Columns |
| --- | --- |
| `auth_student` | `id`, `gmail`, `password_hash`, `fk_refresh_token`, `registration_completed` |
| `refresh_token` | `id`, `token_hash`, `created_at`, `expires_at`, `revoked_at` |

Both IDs are PostgreSQL `BIGINT GENERATED ALWAYS AS IDENTITY`. The
`auth-registration-state.sql` migration adds `registration_completed` with a
default of `TRUE` for existing accounts. New registration explicitly inserts
`FALSE` and changes it to `TRUE` only after the profile is saved. Passwords use
BCrypt. Refresh tokens use 64 random bytes and only their SHA-256 digests are
stored in `auth_db.refresh_token`. The account's `fk_refresh_token` points to its current token; there is
no `student_id` column in `refresh_token`. Login replaces the current refresh
token, refresh rotates it atomically, and logout revokes it. The schema supports
one active refresh token per account. Password changes require the current
password and revoke the active refresh token. Existing access JWTs expire after
the configured access-token lifetime (10 minutes by default).

Login request example:

```json
{ "email": "student@example.com", "password": "example-password" }
```

Registration also requires the profile fields shown in the Swagger walkthrough
below. Refresh and logout accept:

```json
{ "email": "student@example.com", "refreshToken": "token-from-login" }
```

Password changes accept:

```json
{ "oldPassword": "example-password", "newPassword": "updated-password" }
```

Authentication and authorization remain separate:

- Auth verifies identity and creates RS256 JWTs.
- Auth validates the JWT once through NGINX `auth_request`.
- NGINX forwards verified `X-User-Id`, `X-User-Email`, and `X-User-Role`
	headers to business services.
- The profile service creates `HttpContext.User` from those internal headers
	and performs authorization and ownership checks.
- Business services enforce roles and resource ownership.
- Profile controllers call static `StudentAccess.CanAccess` directly to check
	ownership or the Admin role before accessing another student's resource.

Only Auth receives `private.pem` through Docker secrets. Auth and the profile
service receive `public.pem`. Public profile requests use identity headers set
by the internal gateway. Direct profile API calls can also supply a user Bearer
token, which the built-in JWT handler validates. The internal profile-provisioning endpoint instead
validates a dedicated RS256 JWT issued by Auth with audience
`UserProfileProvisioning` and scope `profile:create`; a normal login token cannot
provision profiles. Future services that validate JWTs locally need only `public.pem`. Services in C#, Node.js,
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

Location: `UserManagement-Service/UserProfileService.Api`

The API layer is the HTTP entry point. Controllers receive requests, validate
basic input, call the Business layer, and translate results into HTTP responses
such as `200 OK`, `400 Bad Request`, or `404 Not Found`.

Examples:

- `StudentProfileController.cs` contains `StudentController`, which exposes
	profile endpoints under `api/Student`.
- `InterestController` exposes interest lookup, listing, and creation endpoints.
- `NationalityController` exposes nationality lookup, listing, and creation
	endpoints.

`Program.cs` initializes static settings, registers the ASP.NET Core framework
components and Swagger, then maps the controllers. Authentication uses the
built-in JWT handler. For public profile requests, simple middleware builds
`HttpContext.User` from the gateway's verified headers; the internal
profile-provisioning endpoint separately validates its dedicated scoped JWT.
Swagger is enabled when `ASPNETCORE_ENVIRONMENT=Development`.

### 2. Business layer

Location: `UserManagement-Service/UserProfileService.Business`

This layer contains application-facing models and operations. It keeps HTTP
controllers from needing to know how database rows are read or written.

For example, `StudentService`:

- loads a `StudentDTO` from the Data layer;
- converts it to `StudentResponseDTO` for the API;
- applies profile update rules;
- validates related language and language-level values;
- calls `Save()` or `Delete()` when persistence is needed.

### 3. Data layer

Location: `UserManagement-Service/UserProfileService.Data`

The Data layer owns database access. It contains:

- entity and DTO classes;
- SQL statements executed through Npgsql;
- database connection settings;
- Active Record-style methods such as `GetStudentById`, `GetAllInterests`,
	`AddNewNationality`, `Save`, and `Delete`.

### 4. Database layer

Location: `UserManagement-Service/database/init.sql`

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
- `StudentService.Save()` updates an existing student.
- Static `ProfileProvisioningService` creates profiles through the internal endpoint
	called by Auth during registration.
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

From the repository root:

```bash
cd BackEnd
docker compose up --build
```

Compose starts:

| Service | Container port | Host port |
| --- | ---: | ---: |
| Auth service | `8080` | internal only |
| API | `8080` | internal only |
| PostgreSQL | `5432` | `5433` |

A new PostgreSQL volume initializes `auth_db` with `Auth-Service/database/auth.sql`
and `Auth-Service/database/auth-registration-state.sql` through
`Auth-Service/database/init-auth.sql`, and `userprofiledb` with
`UserManagement-Service/database/init.sql` and
`UserManagement-Service/database/seed.sql`. Auth has no
seeded credentials. The profile seed creates demo profiles and reference data;
these profiles have no auth account link. The public
API is available through the gateway at:

- Gateway: http://localhost:5000

In development, open http://localhost:5000/swagger/index.html. Use the
**Select a definition** dropdown to switch between **Authentication** and
**User profiles**. API requests from this UI pass through the gateway.

To stop the services:

```bash
docker compose down
```

To stop the services and remove the persisted database volume:

```bash
docker compose down -v
```

On a new computer, `docker compose up --build` creates a new database volume
and automatically runs the initialization scripts. If the database volume already exists,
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

### Existing databases

For an existing development volume, apply these scripts once:

```bash
docker compose exec -T postgres psql -U postgres -d postgres \
  -f /docker-entrypoint-initdb.d/00-init-auth.sql
docker compose exec -T postgres psql -U postgres -d userprofiledb \
  -f /docker-entrypoint-initdb.d/profile-auth-link.sql
docker compose exec -T postgres psql -U postgres -d userprofiledb -v ON_ERROR_STOP=1 \
  < UserManagement-Service/database/feedback-latest.sql
```

These container paths are mounted from `Auth-Service/database/init-auth.sql`
and `UserManagement-Service/database/profile-auth-link.sql`. The auth script
preserves both existing tables. Its `auth.sql` includes
`Auth-Service/database/auth-registration-state.sql`, mounted inside the container
at `/docker-entrypoint-initdb.d/auth/auth-registration-state.sql`. This adds the
registration state column and treats existing accounts as completed. The profile migration
adds only the nullable `auth_student_id` column and a unique index. Existing
profiles remain unlinked. After verifying account ownership, map each existing
profile to the appropriate `auth_student.id`; do not infer this from matching
numeric IDs. Existing profile passwords are not copied or deleted. The legacy
`student.password` column remains for database compatibility, is no longer read
or updated, and receives an empty string on new profile inserts.

`feedback-latest.sql` prepares `public.feedbackforstudent` with exactly the
columns `id` (auto-generated integer from `SERIAL`), `student_id` (integer), and
`content` (text). It keeps the highest-ID existing feedback per student and
adds a unique index on `student_id`. Subsequent saves update that same row.

### Latest student feedback

Use **User profiles → Feedback** in Swagger. Send a Bearer access token and:

```http
PUT /api/Feedback/4
Content-Type: application/json

{ "content": "My latest feedback." }
```

The route ID is the student profile ID, such as `profileId` from registration.
Students can save their own feedback; Admin can save feedback for any student.
A successful request returns `204 No Content`. The first request inserts the
feedback, and later requests replace `content` while keeping the existing row ID.
Missing or blank content returns `400`, and a nonexistent student returns `404`.
The unique index also prevents duplicate rows when requests arrive concurrently;
the last database write wins. New databases receive the table from `init.sql`.
Existing databases need the feedback migration above.

Read the latest feedback with `GET /api/Feedback/4`, using the same Bearer token
and student profile ID. It returns `200 OK` with only `content`, for example
`{ "content": "My latest feedback." }`.
Students can read their own feedback; Admin can read any student's feedback.
If the student exists but has no feedback yet, the endpoint returns `404`.

To verify the endpoint using a disposable database, build the profile API with
`dotnet build UserManagement-Service/UserProfileService.Api --artifacts-path /tmp/feedback-build`,
then run `python3 tests/feedback_integration.py --artifacts /tmp/feedback-build`.
The check covers migration cleanup, replacement, concurrent saves, and JWT ownership.

### Connections and local execution

Auth reads `ConnectionStrings:AuthConnection` from configuration. Development
settings point to `localhost:5433/auth_db`; Docker overrides this with
`postgres:5432/auth_db`. `Program.cs` assigns that connection string to Auth's
static `SettingDataAccessConnectionString.ConnectionString` once at startup.
The profile service likewise initializes its static connection setting from
`ConnectionStrings:DefaultConnection` and never connects to `auth_db`.
Auth calls the profile service using `UserProfileService:BaseUrl`: Compose sets
`http://user-profile-service:8080`, while development settings use
`http://localhost:5002`. Start both APIs before testing registration.

From this directory, run the services in separate terminals:

```bash
dotnet build BackEnd.sln
dotnet run --project Auth-Service/AuthService.Api --urls http://localhost:5001
ConnectionStrings__DefaultConnection='Host=localhost;Port=5433;Database=userprofiledb;Username=postgres;Password=REDACTED_DB_PASSWORD' \
  dotnet run --project UserManagement-Service/UserProfileService.Api --urls http://localhost:5002
```

Auth's development key paths refer to `../Keys/private.pem` and
`../Keys/public.pem` relative to `Auth-Service/AuthService.Api/`, so the keys
live in `Auth-Service/Keys/`. Override `Jwt__PrivateKeyPath` and `Jwt__PublicKeyPath` if
your key files are elsewhere. Configure the profile API's `Jwt__PublicKeyPath`
to the matching public key for internal registration requests. Public profile operations must be reached through a trusted
gateway for authenticated operations; Compose keeps it internal and NGINX
replaces client-supplied identity headers with verified claims.

## Using Swagger in the Browser

Start Compose from `BackEnd/`:

```bash
docker compose up --build -d
```

If you already have a database volume, first apply the scripts in
[Existing databases](#existing-databases). The profile example also needs the
reference data in `seed.sql`; see the manual seed command above for an existing
database. Seeded profiles do not have login credentials, so register a new
account for this test.

Open http://localhost:5000/swagger/index.html. For every request below, expand
the operation, click **Try it out**, enter the body or query value, then click
**Execute** and check the response code.

### 1. Register and log in

Choose **Authentication** in **Select a definition**. Execute
`POST /api/auth/register` with:

```json
{
  "email": "swagger.student@example.com",
  "password": "SwaggerTest123!",
  "interest": 1,
  "firstName": "Swagger",
  "lastName": "Student",
  "dateOfBirth": "2000-01-01T00:00:00",
  "nativeLanguage": "English",
  "levelTargetLanguage": "Intermediate",
  "targetLanguage": "French",
  "nationality": "France",
  "phoneNumber": "+212600000001",
  "pathToProfileImage": "",
  "preferredTopicsToDiscuss": "Technology and travel"
}
```

The language, level and nationality names match the seed data exactly.
`interest` is a bitmask of the interests' `value_to_extract` flags, rather than
their row IDs. Use positive flag `1` for seeded `Language Exchange`; combine
flags to select multiple interests. Expect
`201 Created` with both IDs:

```json
{ "id": 10, "profileId": 20 }
```

Save the returned **profile ID** for the next step. The IDs shown here are
examples; they can differ. Both credentials and the profile are now saved in
their respective databases. The join date is assigned by the server. A repeated email for a completed account returns
`409 Conflict`; log in to that account or choose another email. If registration
returns `503`, start or repair the profile service and retry the same full body.
Pending registrations cannot log in until the profile has been saved.

Execute `POST /api/auth/login` with:

```json
{
  "email": "swagger.student@example.com",
  "password": "SwaggerTest123!"
}
```

Expect `200 OK` with `accessToken` and `refreshToken`. At this point, Auth saves
the refresh-token digest in `auth_db.refresh_token` and links it to the account.
Save both token values. Click **Authorize**, paste
only the `accessToken` value, and click **Authorize** then **Close**. Swagger
adds `Bearer` automatically; do not type the prefix or include JSON quotes.

### 2. Read your profile

Switch the dropdown to **User profiles**. If its authorization is empty, click
**Authorize** and paste the same access token again.

Execute `GET /api/Student/GetStudentById`, entering the **profile ID** from registration
in the `id` field. Expect `200 OK` with your profile. Accessing another account's
profile returns `403 Forbidden`. Removing authorization and trying again
returns `401 Unauthorized`.

There is no separate profile-creation step or public registration endpoint in
the profile API. Auth already created the profile through its authenticated
internal request.

### 3. Check refresh and logout

Switch to **Authentication** and execute `POST /api/auth/refresh` with:

```json
{
  "email": "swagger.student@example.com",
  "refreshToken": "paste-the-refreshToken-from-login"
}
```

Expect `200 OK` with a new token pair. Replace your saved tokens and update
**Authorize** with the new access token wherever you use it. Reusing the old
refresh token returns `401 Unauthorized`.

Execute `POST /api/auth/logout` with the same email and the **new** refresh
token. Expect `204 No Content`. Refreshing with that token afterward returns
`401 Unauthorized`. Logout revokes the refresh token; access tokens remain valid
until they expire (10 minutes by default).

Auth allows 15 requests per minute by default. If Swagger returns
`429 Too Many Requests`, wait one minute and retry.

Both APIs expose Swagger only in `Development`. If running Auth directly with
the local execution command above, its UI is http://localhost:5001/swagger.
Use the gateway UI for authenticated profile requests because the profile
service relies on the gateway's verified identity headers. `/internal/verify`
and `/internal/profiles` are internal operations and are hidden from Swagger.

Useful current routes include:

| Method | Route | Purpose |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Create credentials and the student profile in one request |
| `GET` | `/api/Student/GetStudentById?id=...` | Get one student |
| `PUT` | `/api/Student/UpdateStudent?id=...` | Update a student |
| `DELETE` | `/api/Student/DeleteStudentById?id=...` | Delete a student |
| `GET` | `/api/Interest/GetAllInterests` | List interests |
| `GET` | `/api/Nationality/GetAllNationalities` | List nationalities |

The exact operation names and request schemas shown in Swagger are the source
of truth because they are generated from the current controllers.

## Testing

### Build verification

```bash
dotnet build BackEnd.sln
```

### Auth and profile integration tests

The test script creates disposable PostgreSQL databases, applies the schemas,
starts both APIs with temporary RSA keys, and cleans up the processes and
databases afterward. It checks registration, duplicate accounts, password
hashing, full registration across both services, pending-registration retries,
JWT verification, refresh rotation, concurrent refresh/replay, expiry,
logout, password changes, profile ownership and profile updates.
It requires Python 3, OpenSSL, psql, the .NET runtime and a local PostgreSQL user
that can create temporary test databases. Existing application records are not
used by the tests.

```bash
dotnet build BackEnd.sln --artifacts-path /tmp/transcendence-auth-build
python3 tests/auth_integration.py --artifacts /tmp/transcendence-auth-build
python3 tests/auth_integration.py --artifacts /tmp/transcendence-auth-build --environment Development
```

The Development run also checks both Swagger documents, the Bearer token
configuration and the shared UI. The default Production run checks that
Swagger routes return `404`.

Use `--dotnet /path/to/dotnet` if needed. PostgreSQL defaults to
`127.0.0.1:5433` with the Compose development credentials; standard `PGHOST`,
`PGPORT`, `PGUSER` and `PGPASSWORD` environment variables override them.

## Troubleshooting

- **Swagger returns a connection/database error:** verify PostgreSQL is healthy
	with `docker compose ps` and check the connection-string note above.
- **Port `5002` is already in use for local execution:** stop the conflicting
	process or change the profile API's `--urls` value.
- **Schema or seed changes do not appear:** initialization scripts run only when
	PostgreSQL first creates its volume. Use the manual seed command above for
	seed changes, or recreate the volume with `docker compose down -v`. Recreating
	the volume deletes local database data.

## Repository Layout

```text
BackEnd/
├── Auth-Service/
│   ├── AuthService.Api/
│   │   └── Dockerfile
│   ├── AuthService.Busniss/
│   ├── AuthService.Data/
│   ├── Keys/
│   ├── database/
│   │   ├── auth.sql
│   │   ├── auth-registration-state.sql
│   │   └── init-auth.sql
│   └── .dockerignore
├── UserManagement-Service/
│   ├── UserProfileService.Api/
│   ├── UserProfileService.Business/
│   ├── UserProfileService.Data/
│   ├── database/
│   │   ├── init.sql
│   │   ├── seed.sql
│   │   └── profile-auth-link.sql
│   ├── Dockerfile
│   ├── Dockerfile.dev
│   ├── Note.txt
│   └── .dockerignore
├── ApiGateway/
│   ├── Dockerfile
│   └── nginx.conf
├── tests/auth_integration.py
├── docker-compose.yml
└── BackEnd.sln
```

Each Docker image uses its service folder as its build context:
`Auth-Service/`, `UserManagement-Service/` or `ApiGateway/`. Compose keeps the
project name `userprofileservice` so existing database volumes remain attached
after the folder reorganization.
