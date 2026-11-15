# Scheduling service

Express + PostgreSQL backend for 7-minute appointments. Student IDs are numbers;
appointment IDs are UUIDs.

## Integration with the main application

This branch contains the Scheduling backend. It reuses User Management’s existing
`GET /api/GetPartnerById?partnerId=<id>` endpoint.
Frontend, Nginx, and main Compose integration changes are maintained separately.
After merging, add Scheduling to the main stack and configure the Profile service
URL and network connection. The standalone setup below can be used independently.

## Standalone run

Requires Docker and Docker Compose v2. From this directory:

```bash
cp .env.example .env
# Edit .env with your configuration.
docker compose up -d --build --wait
```

API: `http://localhost:8083`. Check: `curl http://localhost:8083/health`.

```bash
docker compose logs -f scheduling
docker compose down            # Keep data.
docker compose down --volumes  # Delete saved appointments.
```

## Configuration

See `.env.example` for port and database settings. Keep `.env` private.

- `PROFILE_SERVICE_URL`: reachable Profile service base URL.
- `SCHEDULING_INTERNAL_TOKEN`: same secret in Scheduling and the call service, for completion reports.

Nonempty appointment lists require Profile configuration. Completion reporting
requires its internal token. Missing configuration returns 503.

## API

Public routes require the authenticated gateway's verified headers: `X-User-Id`
(numeric profile ID), `X-Auth-User-Id` (account ID), `X-User-Email`, and `X-User-Role`.
Missing or invalid identity returns 401. Scheduling trusts the private gateway;
it does not verify or forward a JWT. The gateway must overwrite all four headers
using the Auth verification response, and backend services must remain private.

For Profile calls, Scheduling translates `X-Auth-User-Id` into `X-User-Auth-Id`,
which User Management's existing middleware expects. It forwards the verified
student ID, email and role too, with no Authorization header. Only previously
matched partners can be scheduled; a missing interaction returns 403 before INSERT.

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Database readiness |
| POST | `/api/appointments` | Create a pending appointment |
| GET | `/api/appointments` | List own appointments with partner profiles |
| GET | `/api/appointments/:id` | Read one appointment, participants only |
| PATCH | `/api/appointments/:id/status` | Confirm, decline, or cancel |
| GET | `/api/appointments/stats` | Own appointment statistics |
| POST | `/internal/appointments/:id/complete` | Record actual call start/end times |

Creation body: `{"user_b":35,"start_at":"2030-01-20T18:00:00Z"}`.
Status body: `{"status":"confirmed"}`. Only the invited student can confirm/decline;
either participant can cancel. Unanswered pending appointments cancel when their
start time passes. Expiry runs at startup, every 30 seconds, and before reads.
Late confirmation is rejected. Confirmed appointments are not automatically cancelled.
Overlapping bookings return 409; adjacent slots are allowed.

Completion requires `Authorization: Bearer <SCHEDULING_INTERNAL_TOKEN>` and
`{"started_at":"2026-11-15T01:00:00Z","ended_at":"2026-11-15T01:20:30Z"}`.
Use actual past call times. Identical retries do not double-count minutes.

## Integration notes

The main Compose file must connect Profile and Scheduling on a shared backend
network. Set `PROFILE_SERVICE_URL` to the User Management base URL, without `/api`.
Partner data comes from its existing API; `userId` is mapped to `partner.id` and
`nationnality` to `nationality`. Presence and rating values are passed through from
User Management. No extra Profile controller or Profile service secret is needed.
The call-completion token is separate and remains required for internal reports.

Frontend booking/status actions and gateway routing are provided separately.
Scheduling notifications and automatic call-completion reporting still need integration. Started/missed statuses are not automatically assigned. Speaking minutes
use reported actual call duration, never scheduled duration.

For local type checking: Node.js 22+, `npm ci`, then `npm run typecheck`.

Gateway integration must preserve the existing auth subrequest and add:

```nginx
auth_request /_auth_verify;
auth_request_set $scheduling_id $upstream_http_x_user_id;
auth_request_set $scheduling_auth_id $upstream_http_x_auth_user_id;
auth_request_set $scheduling_email $upstream_http_x_user_email;
auth_request_set $scheduling_role $upstream_http_x_user_role;
proxy_set_header X-User-Id $scheduling_id;
proxy_set_header X-Auth-User-Id $scheduling_auth_id;
proxy_set_header X-User-Email $scheduling_email;
proxy_set_header X-User-Role $scheduling_role;
proxy_set_header X-User-Auth-Id "";
proxy_set_header Authorization "";
```

Do not clear the verified email/role/account headers in the Scheduling route.
This is a gateway configuration handoff; no frontend or Nginx files are changed
on this backend branch.
