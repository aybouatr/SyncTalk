# ft_transcendence

Hey team,

To keep our work organized and `main` stable, please follow this branching workflow:

**Branch naming:** `feature/<feature-name>` or `service/<service-name>` or `docs/update-readme`
Examples:
- feature/auth
- feature/matching
- feature/chat
- feature/notification

**Workflow:**
1. Pull the latest `main` before creating your branch
2. Create your branch: `git switch -c feature/your-feature`
3. Work and commit with clear messages (e.g., "Add login validation logic")
4. Push your branch: `git push -u origin feature/your-feature`
5. Open a Pull Request (PR) into `main`
6. Wait for review and approval before merging

⚠️ Please do not push directly to `main`.

This keeps our history clean and makes collaboration easier for everyone.

## Status
Project is in early setup stage. Tech stack, services, and CI/CD
will be defined as the team progresses.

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
