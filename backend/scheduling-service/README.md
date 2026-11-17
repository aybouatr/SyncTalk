# Scheduling service

Express + PostgreSQL backend for 7-minute appointments. Student IDs are numbers;
appointment IDs are UUIDs.

## Integration with the main application

This branch contains the Scheduling backend. It reuses User Management’s existing
`GET /api/GetPartnerById?partnerId=<id>` endpoint.
Frontend, Nginx, and main Compose integration changes are maintained separately.
The DevOps teammate adds Scheduling to the main Compose stack using this service's
`Dockerfile`, and configures its database, Profile service URL, and backend network.

## Configuration

See `.env.example` for runtime settings supplied by the main Compose stack.
Keep actual credentials private.

- `APPOINTMENTS_PORT`: HTTP listening port (default: 8080).
- `DATABASE_URL`: PostgreSQL connection URL, including credentials, host, port, and database name.
- `PROFILE_SERVICE_URL`: reachable Profile service base URL.
- `NOTIFICATION_SERVICE_URL`: Notification base URL, e.g. `http://notification-service:8001`; enables invitations and reminders when configured.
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
either participant can cancel. Unanswered pending appointments have a 5-minute
grace period after their scheduled start; the invited student can confirm or decline
during that window. Expiry runs at startup, every 30 seconds, and before reads.
Confirmation is rejected at or after the grace deadline. Confirmed appointments
are not automatically cancelled. The grace period does not extend the reserved
7-minute slot.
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
Automatic call-completion reporting still needs integration. Started/missed statuses are not automatically assigned. Speaking minutes
use reported actual call duration, never scheduled duration.

## Appointment notifications

Creation records a `partnerWannaSchedulePractice` invitation for the invited
student in the same transaction as the appointment. After commit, Scheduling
attempts `POST /notifications` immediately. The proposer is `callerId`, and
`user_id` is the invited student. A notification outage does not fail the saved
booking. Pending invitations retry in the background until their 5-minute grace
deadline; invitations are not retried after acceptance, decline or cancellation.
Configuring the Notification URL later allows queued invitations to be sent.

### Reminders

At startup and every 30 seconds, confirmed appointments starting within the next
5 minutes trigger a `sessionReminder` for each participant through
`POST /notifications`. Appointments confirmed less than 5 minutes before their
start are picked up on the next check. Pending, cancelled and already-started
appointments do not trigger reminders. Delivery is normally within 30 seconds
after the five-minute threshold, while the service is running.

`scheduled_session_notifications` records each recipient and notification type separately. Successful
requests are not resent after a restart; failed requests retry after 60 seconds
while the corresponding invitation or reminder remains eligible. Atomic claims prevent simultaneous
workers from sending the same reminder during normal processing. Offline users
still receive a stored notification (`sent_count: 0` is successful).

Notification currently has no idempotency key: a timeout or error after it stores
the notification, or a crash before Scheduling records success, can cause a
duplicate on retry. End-to-end deduplication requires Notification support.
Its payload also has no appointment ID field yet. Status-change notifications
remain separate work. No Notification, frontend, Nginx or main Compose files are
changed here; DevOps must supply the Notification URL and shared network.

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
