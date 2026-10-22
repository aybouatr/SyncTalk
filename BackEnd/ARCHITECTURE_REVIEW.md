# Architecture and team integration review

Reviewed on 20 October 2026. Findings, source locations and verification results
below record that code snapshot; they do not establish that the issues have
since been fixed. Application code and the running development stack were not
changed for that review. The implementation update and learning sections describe
the later static-helper refactor.

## Implementation update — 21 October 2026

Both services keep their API → Business → Data boundaries and now call
application helpers directly. Controllers have parameterless constructors;
Auth's controller calls static `AuthenticationService` methods, which call
static Auth Data helpers. `ProfileProvisioningService` is static as well.

Auth's `Program.cs` reads configuration once into static
`AuthService.Busniss.Settings.AuthSettings` and
`AuthService.Data.Database.SettingDataAccessConnectionString.ConnectionString`.
Data operations create and dispose `NpgsqlConnection` objects, using Npgsql's
built-in pooling. `ProfileRegistrationClient` directly creates and owns a static
`HttpClient`; it does not use `IHttpClientFactory` or `AddHttpClient`.
`PendingRegistration` is still an ordinary resource-holding object with a
conventional constructor, created directly to hold a connection and transaction
for one registration attempt.

Profile controllers call static `StudentAccess.CanAccess` for resource ownership
instead of an injected `IAuthorizationService` or custom authorization handler.
The custom `GatewayAuthenticationHandler` has been removed. Profile `Program.cs`
uses the built-in JWT authentication handler and simple middleware that builds
a `ClaimsPrincipal` from the gateway's verified headers. The internal
profile-provisioning endpoint still requires its separate RS256 token, audience
`UserProfileProvisioning` and scope `profile:create`.

There are no application `AddScoped`, `AddSingleton`, or `AddTransient`
registrations. Framework registrations such as `AddControllers`, Swagger,
`AddAuthentication` and `AddAuthorization` remain. The 20 October findings retain
their original handler names and source locations as historical evidence;
replacing those classes does not by itself resolve the recorded trust-boundary
or role-model findings.

## Result

The project has two deployable application services, a shared NGINX gateway,
and two logical databases on one PostgreSQL server. Both services have API,
Business and Data projects. The structure supports adding team services, but
the issues below should be addressed before treating the combined application
as ready for shared frontend use.

Build and integration checks passed. Gateway experiments also reproduced CORS,
forwarded-header, WebSocket and redirect problems. A passing registration test
does not cover these browser and multi-service integration problems.

## Findings to address before merging

P1 means a security, data-integrity or common integration problem to address
before sharing this setup. P2 means a functional gap or contract that needs an
explicit decision. Source paths below are relative to `BackEnd/`.

| Priority | Finding and consequence | Evidence / next action |
| --- | --- | --- |
| P1 | **The current JWT signing private key already exists in Git history.** Its moved copy is also not ignored. Someone with that key can sign tokens trusted by these services. | `git ls-files '*private.pem'` includes the old `UserProfileService/Keys/private.pem`; the current key matches that HEAD version. Root `.gitignore` does not exclude the new location. Replace the signing key, distribute the matching public key, protect private files with Git ignores, and coordinate any history cleanup with the team. Removing a file from the latest commit does not erase history. No key contents were printed during this review. |
| P1 | **Matching endpoints authenticate through the gateway but do not check resource ownership.** A logged-in student can request another student's partner history or submit interactions for unrelated IDs. | `UserManagement-Service/UserProfileService.Api/Controllers/MatchedInteractionsController.cs:16` and `:32`. Add resource-level authorization; obtaining a valid JWT must not authorize arbitrary student IDs. |
| P1 | **Profile browser responses contain duplicate CORS origin headers.** A same-origin Swagger request can work while the React frontend fails. | Gateway test observed two `Access-Control-Allow-Origin: http://localhost:3000` headers. NGINX adds one at `ApiGateway/nginx.conf:22`, and profile CORS adds another in its `Program.cs`. Give CORS one owner, such as the gateway. The browser's [CORS check](https://fetch.spec.whatwg.org/#cors-check) requires an acceptable origin value. |
| P1 | **A shared target-language record can be changed for several profiles by one update.** | `UserManagement-Service/UserProfileService.Data/Entities/info_Target_Language.cs:321` updates the referenced row in place. `database/seed.sql:149` and `:183` give Alice and Charlie the same target row. Make ownership of this mutable row exclusive, or assign a new row when changing one profile. |
| P1 | **All clients behind NGINX share the Auth rate-limit bucket.** Fifteen combined auth requests per minute can throttle the whole team. | Auth `Program.cs:54` uses `Connection.RemoteIpAddress` and does not process trusted forwarded headers. Configure trusted proxy handling before rate limiting, or enforce the client limit at the gateway. Do not blindly trust arbitrary client-supplied forwarding headers. See [ASP.NET proxy guidance](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/proxy-load-balancer?view=aspnetcore-8.0). |
| P2 | **Protected locations lose common proxy headers.** The verified `X-User-*` values are correctly replaced, but client IP, scheme and original Host forwarding are not preserved as intended. | Location-level headers at `ApiGateway/nginx.conf:103`, `:121`, `:139` suppress server-level `proxy_set_header` inheritance. The test observed no `X-Real-IP` or `X-Forwarded-Proto`, an upstream Host, and an unchanged client-supplied `X-Forwarded-For`. Repeat/include the complete common header set in protected locations. [NGINX documents this inheritance rule](https://nginx.org/en/docs/http/ngx_http_proxy_module.html#proxy_set_header). |
| P2 | **WebSocket forwarding is incomplete.** A future chat or game service will not receive the upgrade handshake. | `$connection_upgrade` is defined but unused. The test backend received no `Upgrade`, received `Connection: close`, and returned 426. Add explicit upgrade headers to the relevant routes and agree on heartbeats and timeouts. See [NGINX WebSocket configuration](https://nginx.org/en/docs/http/websocket.html). |
| P2 | **Gateway redirects use internal port 8080.** | Live requests to `localhost:5000/swagger` and `/api/matching` returned 301 locations pointing at `localhost:8080/...`. Use suitable relative redirects, for example with [absolute_redirect off](https://nginx.org/en/docs/http/ngx_http_core_module.html#absolute_redirect), and verify browser navigation through the published port. |
| P2 | **Profile authentication trusts any peer that can reach it with `X-User-*` headers.** | `UserManagement-Service/UserProfileService.Api/Authorization/GatewayAuthenticationHandler.cs:14` accepts those headers. Compose places all services on one network. Keep gateway-only reachability as an enforced trust boundary, or independently validate JWTs; merely hiding the host port does not isolate it from other containers. |
| P2 | **Native language and nationality edits can return success without changing the selected reference.** | `StudentProfileController.cs:71` and `:80` change DTO names, while `Data/Entities/Person.cs:147` and `:156` persist the old IDs. Resolve the requested names to the correct IDs before saving. |
| P2 | **Profile email edits are not coordinated with Auth.** | `StudentProfileController.cs:70` accepts a new email; `Data/Entities/Person.cs:133` saves it. This can drift from `auth_student.gmail` or take an email needed by another registration. Define whether it is a contact email or the account identity, then enforce the corresponding update/uniqueness workflow. |
| P2 | **Deleting a profile does not delete or disable its auth account.** | `Data/Entities/Student.cs:794` only changes `userprofiledb`. Auth remains completed and can issue tokens; another registration is rejected. Define profile deletion versus account deletion and recovery. Existing match/message/friend foreign keys can also make deletion fail and be reported as 404. |
| P2 | **Update validation is weaker than registration validation.** | PUT reuses `StudentResponseDTO` and accepts join dates, interest values and birth dates without the registration rules. Invalid reference names can produce a 500 with exception details. Introduce a dedicated validated update request. |
| P2 | **Admin behavior is inconsistent.** | `StudentOwnerOrAdminHandler` allows Admin, but profile actions require `Roles = "Student"`; an Admin-only principal fails that earlier check. Auth currently issues only the Student role. Agree on the intended role model before another service relies on Admin. |
| P2 | **Readiness, Git hygiene and parallel stacks need attention.** | Profile has no readiness endpoint/check; `service_started` is not HTTP readiness. Gateway `/health` only proves NGINX is running. Generated `bin`/`obj` artifacts remain tracked/unignored, and fixed container names and published ports conflict across parallel stacks. |

Additional source-review finding: the recent-partners query has a direction
mapping issue when the requested student is the second participant
(`Data/Entities/Match_Interactions.cs:223`). Include both participant directions
when testing that module. This review did not execute every legacy module or
every failure described in the source-review findings.

## 1. Overall architecture

```mermaid
flowchart TD
    Browser[Frontend / Swagger] --> Gateway[NGINX gateway :5000]
    Gateway -->|/api/auth/*| AuthAPI[AuthService.Api]
    Gateway -.->|JWT verification for protected requests| AuthAPI
    Gateway -->|profile and reference routes| ProfileAPI[UserProfileService.Api]
    AuthAPI --> AuthBusiness[AuthService.Busniss]
    AuthBusiness --> AuthData[AuthService.Data]
    AuthData --> AuthDB[(auth_db)]
    AuthBusiness -->|Scoped JWT + POST /internal/profiles| ProfileAPI
    ProfileAPI --> ProfileBusiness[UserProfileService.Business]
    ProfileBusiness --> ProfileData[UserProfileService.Data]
    ProfileData --> ProfileDB[(userprofiledb)]
    Gateway -.->|/api/matching/* - service not yet configured| Matching[Team matching service]
    Gateway -.->|/api/schedule/* - service not yet configured| Schedule[Team schedule service]
```

The two databases share a PostgreSQL instance and the Compose superuser today.
Their ownership is a code boundary, not a separate database-permission boundary.
Separate database users would enforce the intended isolation more strongly.

Matching, messages, conversations, friends and AI suggestion storage currently
remain inside UserManagement. Their classes and tables are modules in that
service, not independently deployed microservices. Profile call statistics
also query matching storage directly. Extracting those modules requires new
service contracts rather than moving folders alone.

## 2. The patterns present after the implementation update

| Architecture / pattern | Plain explanation | Where it appears |
| --- | --- | --- |
| Service-based architecture with an API Gateway | Independently running services have one public HTTP entry point. | Compose services and NGINX routes. |
| Three-layer architecture | API handles HTTP, Business handles workflows, Data executes SQL. | The API/Business/Data projects in both service folders. |
| Static Service Layer | A static method represents an application operation such as register, login or create profile. Controllers call these helpers directly. | `AuthenticationService`, `ProfileProvisioningService`. |
| Table Data Gateway / repository-like access | A class groups SQL operations for a table and returns DTOs. | `AuthStudent`, `RefreshToken`, and static profile `Data/Entities` classes. |
| Active Record-like facade | An object holds loaded profile state and offers `Find`/`Save`, delegating SQL to another class. | `StudentService`; persistence itself is in the Data layer. |
| DTOs and manual mapping | Request, response and stored-data shapes are separate objects; code explicitly copies between them. | `RegisterRequest`, `RegistrationResponse`, `StudentDTO`, `StudentResponseDTO`. |
| Direct calls and startup configuration | Parameterless controllers call static helpers; `Program.cs` initializes shared settings once. | `AuthSettings`, each service's `SettingDataAccessConnectionString`, static Auth Data helpers. |
| HTTP adapter with a shared client | One static component handles the protocol used to call another service and directly owns its client. | `ProfileRegistrationClient`, its static `HttpClient`, configured base URL and timeout. |
| Framework authentication and direct resource checks | JWT authentication or verified gateway headers identify a caller; application helpers check ownership directly. | JWT handler, verified-header middleware in profile `Program.cs`, `StudentAccess.CanAccess`, dedicated `ProfileProvisioning` policy. |
| Local transactions and pessimistic locking | Related writes commit together; a locked account serializes token rotation or registration retries. | Npgsql transactions, `FOR UPDATE`, profile email advisory lock. |
| Idempotent provisioning and resumable orchestration | Retrying an interrupted signup uses the same account and reuses its existing profile. | `PendingRegistration`, `registration_completed`, internal profile lookup by account ID. |
| Scoped resource cleanup | Connections and transactions are disposed when the operation ends. | `using`, `await using`, and `PendingRegistration.IAsyncDisposable`. |

[Table Data Gateway](https://martinfowler.com/eaaCatalog/tableDataGateway.html)
and [Service Layer](https://martinfowler.com/eaaCatalog/serviceLayer.html) are
the closest established descriptions for much of this implementation.

Important naming distinctions:

- `Data/Entities` does not mean these are Entity Framework entities. SQL is
  written manually with Npgsql; there is no EF tracking or ORM migration system.
- The static SQL classes are not strict Active Record objects: detached DTOs
  carry row data while gateway classes carry SQL.
- Static connection-string settings hold startup configuration; they do not
  implement a connection factory abstraction. Auth Data opens
  `NpgsqlConnection` directly, with Npgsql's connection pooling still available.
- Static application helpers and a shared `HttpClient` are not registrations
  in a dependency injection container. ASP.NET Core's own framework services
  still use its normal registrations.
- `PendingRegistration` holds one local database transaction; it is not a
  general Unit of Work abstraction or an injected service. Its constructor
  receives resources from the Data operation that creates it directly.

The layers are pragmatic rather than strict Clean/Hexagonal Architecture:
Business references concrete Data classes, and some profile controllers call
Data directly. There is no generic repository abstraction, CQRS, mediator,
event bus, outbox, circuit breaker or complete Saga framework in the current code.
Async/await is used extensively in Auth, while many legacy profile/data methods
remain synchronous and static.

## 3. Understand the main request flows

### Registration

1. Frontend sends the full student request to `POST /api/auth/register`.
2. Auth validates it and stores a durable pending identity in `auth_db`.
3. Auth locks that account during coordination, creates a short-lived service
   JWT, and sends only profile fields to `POST /internal/profiles`.
4. UserManagement validates the service token, references and profile values;
   it atomically inserts person, target-language information and student data.
5. Auth marks the account complete and returns the Auth ID and profile ID.

The databases do not share an atomic transaction. On uncertainty, the identity
remains pending and login is blocked. The caller retries with the same
credentials; provisioning reuses the same profile. This is a resumable workflow,
with no background recovery worker or stored profile-request payload. A profile
already saved by an earlier attempt is the one reused on retry. Holding a local
account lock and connection across HTTP also has a capacity cost under load.

### Login and refresh

1. Login reads the completed account and verifies the BCrypt password hash.
2. Auth signs an RS256 access JWT and creates a random refresh token.
3. Only the refresh token's SHA-256 digest is stored in `auth_db.refresh_token`.
4. `auth_student.fk_refresh_token` points to the current token.
5. Refresh locks the account, validates/revokes that token, writes a replacement,
   and updates the pointer in one local transaction.

Access JWT verification is stateless; refresh sessions are stored in the
database. There is one current refresh token per account. Login replaces the
previous one. Logout and password change revoke refresh credentials, while
already-issued access JWTs remain valid until expiry, currently ten minutes.

### A protected profile request

1. Browser sends `Authorization: Bearer <accessToken>` to the gateway.
2. NGINX calls Auth's `/internal/verify` before forwarding a protected request.
3. Auth validates the JWT and returns verified identity headers.
4. NGINX overwrites incoming `X-User-Id`, `X-User-Email` and `X-User-Role`.
5. Profile creates its caller identity from those headers.
6. Its controllers call `StudentAccess.CanAccess`, checking the profile's
   `auth_student_id` against the authenticated Auth ID before
   reading/updating/deleting that profile.

Every protected gateway request depends on Auth being available. Gateway
authentication establishes identity; each business service still has to enforce
its own ownership and permissions.

## 4. Gateway behavior verified in this review

The experiment used the current NGINX configuration in a disposable container,
with only listening addresses substituted for isolated test processes. Real
Auth and Profile APIs ran against disposable PostgreSQL databases and temporary
RSA keys. Matching and Schedule were echo backends, not implementations of
your teammates' services. The normal development stack was not restarted.

| Check | Observed result |
| --- | --- |
| Build of all six .NET projects | Passed; one existing unreachable-code warning in `Student.cs`. |
| Existing Development integration suite | Passed: registration, retries, concurrency, tokens, profile ownership and Swagger visibility. |
| Protected route without a token | 401 for profile, matching and schedule prefixes. |
| Valid token through real Auth and Profile via NGINX | 200 for the caller's profile. |
| Forged `X-User-*` headers | Replaced by verified identity; forged Admin request for another profile returned 403. |
| Matching and Schedule HTTP routing | Passed with the echo backends. Prefixes and query strings were preserved. |
| POST body forwarding | Method and JSON body preserved. |
| Unauthenticated CORS preflight | 204. |
| Gateway access to internal endpoints | 404. |
| Authentication Swagger document | Served correctly. |
| Browser-origin profile response | Two CORS origin headers: finding confirmed. |
| Common forwarding headers | Missing/incorrect as described in the findings. |
| WebSocket upgrade probe | Backend received no upgrade header and returned 426. Frame transport was not tested. |
| Live `/swagger` and `/api/matching` redirects | 301 to internal port 8080: finding confirmed. |

The slashless matching test in the isolated Python experiment automatically
followed the redirect; the separate live check inspected the original 301.

These tests do not establish that every legacy profile operation is correct.
The matching authorization and profile update/deletion findings came from source
review. The suite updates a profile with largely unchanged values and therefore
does not catch all changed-reference bugs. It also does not exercise every JWT
failure, actual process crashes, client rate limits or complete browser sessions.

## 5. Contract for adding a teammate's service

Adding a Compose service does not automatically add its gateway route.

For example, the existing matching route can use a teammate's service declared
like this, after its Dockerfile exists:

```yaml
services:
  matching-service:
    build:
      context: ./Matching-Service
      dockerfile: Dockerfile
    expose:
      - "8080"
    networks:
      - userprofile-network
```

The application must itself listen on `0.0.0.0:8080`; `expose` does not start a
listener. Add a working health check appropriate to that image. The existing
NGINX matching route already names this service, so another matching route is
not needed. A completely new service, such as chat, needs a new route as well.

| Team decision | Current contract to preserve or explicitly revise |
| --- | --- |
| Service DNS name | Matching uses `matching-service`; Schedule uses `schedule-service`. Neither is defined in Compose yet. |
| Listening address and port | Bind to `0.0.0.0:8080` inside the container. NGINX uses container DNS names, not host `localhost`. |
| Public route prefix | Existing placeholders are `/api/matching/` and `/api/schedule/`. Reserve a unique prefix for every additional service. |
| Path rewriting | Current rules preserve the entire URI: `/api/matching/example` reaches the backend with that path. |
| Identity | JWT `sub` and `X-User-Id` are the Auth account ID, not necessarily a student profile ID. |
| Profile ID | Registration returns `profileId` separately. Profile ownership maps it through `student.auth_student_id`. |
| Roles | Auth currently emits `Student`. Define additional roles before other services depend on them. |
| Authorization | Enforce resource ownership inside each service, even though the gateway verified the JWT. |
| Data ownership | Each service owns its persistence. Do not reference another service's Data project or query its tables as an integration mechanism. |
| JWT keys | The signing private key belongs only to Auth. A service validating JWTs receives the public key and agreed issuer/audience/algorithm. |
| Readiness | Provide a real health/readiness endpoint and configure it in Compose. |
| CORS and WebSockets | Agree on one CORS owner and explicitly configure upgrade routes when required. |

Practical merge sequence:

1. Add `BackEnd/<Service-Name>/` with its projects, Dockerfile and `.dockerignore`.
   Add .NET projects to `BackEnd.sln`; Node/Python/Go services do not need a .NET
   solution entry.
2. Add a Compose service with the correct build context, internal port, network,
   configuration and readiness check. Business service host ports normally stay
   unpublished; the gateway is the public HTTP entry point.
3. Add or confirm its explicit NGINX prefix and upstream DNS name. Decide path
   preservation before implementing its controllers.
4. Apply the corrected shared proxy/header configuration and the agreed identity
   trust boundary. Enforce ownership in the new service.
5. Agree on request/response DTOs, Auth ID versus profile ID, error statuses,
   database ownership and whether calls require user or service credentials.
6. Add its Swagger document if desired, then test missing/invalid tokens,
   ownership, browser Origin headers, payload forwarding and WebSockets where
   applicable. Rebuild the affected images; a source merge alone does not update
   an already-running NGINX image.

Before extracting existing matching/chat tables, agree who owns their records
and how profile deletion and statistics work across services. Existing SQL
foreign keys and in-process calls cannot remain the integration contract after
those modules become independently owned services.

## 6. Reading order for learning this project

1. `docker-compose.yml`: which programs run and how they communicate.
2. `ApiGateway/nginx.conf`: which URL reaches which service.
3. Each service's `Program.cs`: framework setup, startup configuration, JWT authentication and verified-header middleware.
4. Auth `Controllers/AuthController.cs` and `DTOs/RegisterRequest.cs`: the public API contract and direct static calls.
5. `AuthSettings.cs`, Auth Data's `Database/DbConnectionFactory.cs` (the `SettingDataAccessConnectionString` class), and `AuthenticationService.cs`: static configuration and signup/login/refresh/password workflows.
6. `ProfileRegistrationClient.cs`: the shared HTTP client and call from Auth to UserManagement.
7. Profile `InternalProfilesController.cs` and static `ProfileProvisioningService.cs`: private profile creation.
8. `AuthStudent.cs`, `PendingRegistration.cs`, `RefreshToken.cs`: static SQL helpers, directly opened connections and transaction resource cleanup.
9. Profile `StudentService.cs`, `Entities/Student.cs`, `Entities/Person.cs`: reading and updating profile state.
10. `StudentAccess.cs` and its controller calls: direct ownership checks after authentication.
11. `tests/auth_integration.py`: concrete successful, rejected, concurrent and interrupted workflows.

Use the source paths under each service folder; similarly named Business and
Data classes serve different responsibilities.
