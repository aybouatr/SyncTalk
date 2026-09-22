## Docker and microservice routing setup
The project uses one Docker Compose stack and Nginx as the public entry point.

### Added infrastructure
- `devops/docker/docker-compose.yml`
  - Defines the main app network
  - Adds `nginx`, `auth-service`, `profile-service`, `matching-service`, and `postgres`
  - Keeps the existing backend profile service running as the profile container
- `devops/nginx/config/nginx.conf`
  - Routes incoming API traffic through Nginx
  - Maps:
    - `/api/auth/` -> `auth-service`
    - `/api/profile/` -> `profile-service`
    - `/api/matching/` -> `matching-service`

### Why this was added
This gives the project a microservice-like gateway structure while keeping the profile backend behind one public API address.

### Backend handoff for Ayoub's team
The profile controller route was changed from an `api/[controller]` route to:

```csharp
[Authorize]
[Route("[controller]")]
[ApiController]
```

This is intentional because Nginx already owns the public `/api/profile/` prefix and removes it before forwarding the request to the .NET service. Do not add `/api/profile/` to the controller route, or the path will be duplicated.

The current student creation endpoint is therefore:

```text
POST http://localhost:8080/api/profile/Student/AddNewStudent
```

The service currently expects a valid nationality in the request body. For example:

```json
{
  "username": "hmida",
  "email": "test@test.com",
  "password": "123456",
  "levelTargetLanguage": "Intermediate",
  "targetLanguage": "English",
  "nativeLanguage": "English",
  "nationality": "France"
}
```

Without `nationality`, the backend falls back to its legacy placeholder value (`dfault`), which is not in the database and results in HTTP 500. The request should eventually be validated and return HTTP 400 instead of exposing an internal save error.

### Naming recommendation
Please use `register` for the public account-creation concept rather than exposing `student` as the registration action. A better future contract would be:

```text
POST /api/auth/register
```

The created account can still receive the `Student` role and have a student profile internally. This keeps the API aligned with authentication terminology and leaves room for other account types such as admins or teachers. Until that endpoint is implemented, clients should use the existing `POST /api/profile/Student/AddNewStudent` endpoint.

### Message for Ayoub's team

Hi Ayoub's team, I was thinking about separating authentication from the
`UserProfileService`. What do you think? The Auth service could own
registration, login, password verification, JWT creation, refresh tokens, and
authentication-related errors. The UserProfile service could continue to own
student profile data, interests, languages, nationalities, and profile updates.

The public contract should be:

```text
POST /api/auth/register
POST /api/auth/login
```

After login, the Auth service returns a JWT. The client sends that token to
protected UserProfile endpoints through Nginx. This separation prevents the
profile service from becoming responsible for account authentication and leaves
room for other account types such as admins or teachers.

### Run the stack
```bash
cd /home/eazmir/Desktop/ft_transcendence
make build
make up
```

Access points:
- `http://localhost:8080/api/auth/`
- `http://localhost:8080/api/profile/`
- `http://localhost:8080/api/matching/`

### Current service note
The repo currently contains the user profile backend as the main app service, while auth and matching are scaffolded as placeholders behind Nginx. These are ready to be replaced by real service implementations later. The `register` recommendation above is an API design direction, not an endpoint currently provided by the placeholder auth service.

## Test the API

Start the stack before running the requests below:

```bash
make build
make up
make ps
```

The public gateway listens on `http://localhost:8080`. Use `-i` with `curl` to
show the HTTP status and response headers.

### Check the services

The profile service does not currently expose a dedicated health endpoint. A
reference-data request is a simple way to verify that Nginx, the API, and the
database are reachable:

```bash
curl -i "http://localhost:8080/api/profile/api/Interest/GetAllInterests"
curl -i "http://localhost:8080/api/profile/api/Nationality/GetAllNationalities"
```

### Create a student profile

`AddNewStudent` is currently anonymous, so it can be tested without a token.
Use a new email each time to avoid violating database constraints:

```bash
curl -i -X POST "http://localhost:8080/api/profile/Student/AddNewStudent" \
  -H "Content-Type: application/json" \
  -d '{
    "firstName": "Test",
    "lastName": "Student",
    "dateOfBirth": "2000-01-15T00:00:00Z",
    "nativeLanguage": "English",
    "levelTargetLanguage": "Intermediate",
    "targetLanguage": "English",
    "nationality": "France",
    "phoneNumber": "+33123456789",
    "email": "test-student-001@example.com",
    "password": "123456",
    "interest": 0
  }'
```

A successful insert returns `200 OK`. The request must use values that already
exist in the database for `nationality`, `nativeLanguage`, `targetLanguage`,
and `levelTargetLanguage`.

### Call protected endpoints

Student listing and lookup require a JWT whose role is `Student`. Once an auth
service returns a token, store it in an environment variable and call the
endpoint as follows:

```bash
export TOKEN="paste-the-jwt-token-here"

curl -i "http://localhost:8080/api/profile/Student/GetAllStudents" \
  -H "Authorization: Bearer $TOKEN"

curl -i "http://localhost:8080/api/profile/Student/GetStudentById?id=1" \
  -H "Authorization: Bearer $TOKEN"
```

The current `auth-service` and `matching-service` containers are Nginx
placeholders, not implemented APIs. Therefore login and match requests cannot
be tested end to end until those services are replaced with their real
implementations. For interactive testing of the profile service in development,
open `http://localhost:8081/swagger` directly after the profile container is
running.

## Authentication service container

The project currently has one real .NET container, `profile-service`. The
`auth-service` container is still an Nginx placeholder. The existing login
business logic is located in the profile backend, but it should be moved into a
dedicated Auth API before exposing public authentication routes.

### Target Auth API structure

Create a separate ASP.NET project with a structure similar to:

```text
backend/AuthService/
  AuthService.Api/
  AuthService.Business/
  AuthService.Data/
  Dockerfile
```

The Auth API should expose routes without the public `/api/auth/` prefix:

```csharp
[ApiController]
[Route("")]
public class AuthController : ControllerBase
{
    [HttpPost("register")]
    public IActionResult Register(...) { ... }

    [HttpPost("login")]
    public IActionResult Login(...) { ... }
}
```

The public endpoints will then be:

```text
POST http://localhost:8080/api/auth/register
POST http://localhost:8080/api/auth/login
```

### Auth service in Docker Compose

Replace the placeholder `auth-service` definition in
`devops/docker/docker-compose.yml` with the real .NET service:

```yaml
auth-service:
  build:
    context: ../../backend/AuthService
    dockerfile: Dockerfile
  container_name: auth-service
  expose:
    - "8080"
  environment:
    ASPNETCORE_URLS: http://+:8080
    ConnectionStrings__DefaultConnection: "Host=postgres;Port=5432;Database=userprofiledb;Username=postgres;Password=REDACTED_DB_PASSWORD"
  depends_on:
    postgres:
      condition: service_healthy
  networks:
    - app-network
```

The Auth service Dockerfile should publish and run the API on port `8080`:

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY . .
RUN dotnet restore AuthService.Api/AuthService.Api.csproj
RUN dotnet publish AuthService.Api/AuthService.Api.csproj \
    -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app
COPY --from=build /app/publish .
EXPOSE 8080
ENTRYPOINT ["dotnet", "AuthService.Api.dll"]
```

### Nginx routing

Configure `devops/nginx/config/nginx.conf` so Nginx removes `/api/auth/` and
forwards the remaining path to the Auth API:

```nginx
location /api/auth/ {
    proxy_pass http://auth-service:8080/;

    proxy_set_header Host $host;
    proxy_set_header X-Real-IP $remote_addr;
    proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
    proxy_set_header X-Forwarded-Proto $scheme;
}
```

The forwarding works as follows:

```text
/api/auth/register -> http://auth-service:8080/register
/api/auth/login    -> http://auth-service:8080/login
```

Start the complete stack with:

```bash
docker compose -f devops/docker/docker-compose.yml up --build
```

Then test the public gateway with:

```bash
curl -i -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'

curl -i -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"123456"}'
```

The login response should contain a JWT. Send it to protected profile routes:

```bash
export TOKEN="paste-the-jwt-token-here"
curl -i http://localhost:8080/api/profile/Student/GetAllStudents \
  -H "Authorization: Bearer $TOKEN"
```

Until the Auth API is created, `/api/auth/*` still points to the placeholder
container. The existing profile registration endpoint remains:

```text
POST http://localhost:8080/api/profile/Student/AddNewStudent
```
