# Scheduling service — frontend guide

Schedules seven-minute practice sessions between previously matched students.

## Access and authentication

Call through Nginx: **`https://localhost:8080`** in the current Compose setup.
Use relative URLs with the existing `fetchWithRefresh` helper; it attaches the
logged-in user's JWT and handles refresh. Do not send identity headers yourself.
Nginx supplies the verified identity to Scheduling.

```typescript
import { fetchWithRefresh } from './fetchWithRefresh';
```

Frontend API code lives in `frontend/src/services/sessions.API.ts`.
Backend routes live in `src/server/SessionRouters.ts`, mounted by `server.ts`.

## Endpoints

| Method | Path | Purpose | Success |
|---|---|---|---|
| POST | `/api/appointments` | Propose an appointment | 201 |
| GET | `/api/appointments` | List the caller's appointments, with partner details | 200 |
| GET | `/api/appointments/stats` | Get the caller's statistics | 200 |
| GET | `/api/appointments/:id` | Read one appointment, participants only | 200 |
| PATCH | `/api/appointments/:id/status` | Confirm, decline or cancel | 200 |

`:id` is the **appointment UUID**, not a student ID.

## 1. Create an appointment and receive its ID

Send only the invited student's numeric Profile ID and the start time:

```typescript
interface CreateAppointmentRequest {
  user_b: number;
  start_at: string; // Future UTC ISO timestamp ending in Z.
}
```

```http
POST /api/appointments HTTP/1.1
Host: localhost:8080
Authorization: Bearer <user-JWT>
Content-Type: application/json

{
  "user_b": 35,
  "start_at": "2026-12-01T18:00:00Z"
}
```

The request travels over HTTPS. Scheduling gets `user_a` from the authenticated
identity, sets `status` to `pending`, and uses a fixed seven-minute duration.
Do not send `id`, `user_a`, `status` or `duration_minutes`; those fields are not
frontend configuration. The current handler ignores supplied `user_a` and
`duration_minutes` rather than using them.

The partner must be different from you and have a recorded match interaction
with you. Self-bookings, invalid dates and nonnumeric partner IDs are rejected.
Overlapping pending, confirmed or started bookings for either participant return
409; adjacent seven-minute slots are allowed.

Example **201** response (IDs/timestamps are illustrative):

```json
{
  "status": "success",
  "message": "Session created successfully.",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440001",
    "user_a": 12,
    "user_b": 35,
    "start_at": "2026-12-01T18:00:00.000Z",
    "duration_minutes": 7,
    "status": "pending",
    "created_at": "2026-11-19T12:00:00.000Z",
    "actual_started_at": null,
    "actual_ended_at": null,
    "speaking_seconds": 0
  }
}
```

**PostgreSQL generates `data.id` using `gen_random_uuid()`.** Keep that returned
string for reading or changing the appointment. It is also returned in the list.
Do not generate a replacement UUID in the browser.

```typescript
const response = await fetchWithRefresh('/api/appointments', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    user_b: partnerId,
    start_at: selectedDate.toISOString(),
  }),
});
const body = await response.json();
if (!response.ok) throw new Error(body.message || body.error || 'Booking failed');
const appointment: Appointment = body.data;
const sessionId = appointment.id; // Use this in /:id routes.
```

The current frontend `createSession()` returns `Promise<void>` and discards the
response body. To use the ID, update that helper to return `body.data` (or its
`id`) as above. Do not treat its current return value as an appointment.

## 2. Appointment data and response wrappers

JSON dates are strings. Student IDs are numbers; appointment IDs are strings.

```typescript
interface Appointment {
  id: string;
  user_a: number; // Proposer.
  user_b: number; // Invited student.
  start_at: string;
  duration_minutes: number; // Currently always 7.
  status: 'pending' | 'confirmed' | 'declined' | 'cancelled'
        | 'started' | 'missed' | 'completed';
  created_at: string;
  actual_started_at: string | null;
  actual_ended_at: string | null;
  speaking_seconds: number;
}

interface AppointmentPartner {
  id: number;
  userName: string | null;
  nationality: string | null;
  pathToProfileImage: string | null;
  is_online: boolean | null;
  nativeLanguage: string | null;
  targetLanguage: string | null;
  languageLevel: string | null;
  mutualRating: number | null;
  preferredTopicsToDiscuss: string | null;
  interest: number;
}

type AppointmentListItem = Appointment & { partner: AppointmentPartner };
```

`GET /api/appointments` returns:

```typescript
{ success: true, message: string, data: AppointmentListItem[] }
```

Each entry's `partner` is the other participant's profile. `partner.id` is a
numeric Profile ID; it is not the appointment's `id`. The recent-partners API
uses `userId` instead of this `partner.id`. Handle nullable profile fields in UI.
An empty list is `data: []`. Results are ordered by start time, then ID.

`GET /api/appointments/:id`, POST and PATCH return:

```typescript
{ status: 'success', message: string, data: Appointment }
```

Single-read, creation and update responses do **not** include `partner`.
List and stats use `success: true`; the other endpoints use `status: 'success'`.
Check `response.ok` and read `body.data` rather than expecting one universal flag.

## 3. Accept, decline or cancel

Use the saved appointment ID in the URL:

```typescript
const response = await fetchWithRefresh(
  `/api/appointments/${sessionId}/status`,
  {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status: 'confirmed' }),
  },
);
const body = await response.json();
if (!response.ok) throw new Error(body.message || body.error || 'Update failed');
const updated: Appointment = body.data;
```

| Current status | Requested status | Who can do it? |
|---|---|---|
| pending | confirmed | Invited student (`user_b`) |
| pending | declined | Invited student (`user_b`) |
| pending | cancelled | Proposer (`user_a`) |
| confirmed | cancelled | Either participant |

Outsiders cannot read or change an appointment. Only the three requested
statuses above are accepted by PATCH; the frontend cannot mark a call completed.
There is no reschedule endpoint: cancel the old booking and create a new one.

**Five-minute grace:** for an 18:00 booking, confirmation/decline is allowed until
just before 18:05. Confirmation is rejected at 18:05. An unanswered invitation
is cancelled at the next five-second scan or read. A booking still confirmed at
18:05 becomes `missed` and both students receive `sessionMissed`.

Refresh/invalidate appointment and stats queries after POST/PATCH. Refresh when
the page regains focus and periodically while showing pending invitations;
notification arrival alone is not a reliable appointment-state update.

## 4. Statistics

`GET /api/appointments/stats` returns:

```json
{
  "success": true,
  "message": "Session statistics retrieved successfully.",
  "data": {
    "totalSessions": 5,
    "upcoming": 1,
    "pending": 1,
    "completed": 1,
    "cancelled": 1,
    "missed": 0,
    "totalSpeakingMinutes": 6.5
  }
}
```

Values above are illustrative. Counts concern appointments containing the caller.
`upcoming` means confirmed with a future start. `totalSessions` includes all
statuses, including declined, so it need not equal the displayed counters' sum.
`totalSpeakingMinutes` uses actual completed-call seconds, not reserved duration.
Scheduling does not yet receive call-start events from Signaling. A trusted
completion report can correct a missed booking if the call started within the
five-minute grace period.

## 5. Time zones, notifications and calls

- Convert the user's selected local date/time with `Date.toISOString()` before
  sending. Display response timestamps with the browser's local date/time format.
- Scheduling sends `partnerWannaSchedulePractice` to the invited student after
  saving. The scheduler checks every five seconds for two events on confirmed
  bookings and for a missed event on missed bookings. Both students receive
  these events.

  | Event | Eligible from | Eligible until |
  |---|---|---|
  | `sessionReminder` | Five minutes before `start_at` | `start_at` |
  | `sessionReady` | Five seconds before `start_at` | Five minutes after `start_at` |
  | `sessionMissed` | When the booking becomes missed | Until the event is stored for each student |

- Scheduling looks up each due event in `notification` by
  `(session_id, userid, type)` and submits events that are still missing.
  If the request fails before the inbox row is saved, the next scan can pick
  it up while it remains eligible. The appointment stays saved.
- Scheduling adds `session_id` to each appointment notification. `sessionReady`
  also carries `enable_at`, copied from `start_at` as an ISO UTC timestamp.
  The browser can match `session_id` to the booking and enable **Call** at
  `enable_at`, or immediately if the event arrives within the grace period.
- When the invitee confirms or declines, Scheduling sends
  `scheduledPracticeAccepted` or `scheduledPracticeDeclined` to the original
  proposer (`user_a`), with the invitee (`user_b`) as `callerId`. The saved
  status determines which message is eligible until the booked slot ends.
- Notification's unique constraint on `(session_id, userid, type)` handles
  simultaneous attempts. Notification pushes only on a new insert. Presence
  forwards `session_id` and `enable_at` so the frontend can use
  `sessionReminder` as a heads-up and `sessionReady` for the call button.
- After a manual cancellation, Scheduling sends `partnerCancledPractice` to the other
  participant only. Expiring a pending invitation does not send a notification.
- Confirming an appointment does not start a call. The frontend's Signaling
  flow starts calls separately. A Scheduling UUID is not automatically a
  Signaling room ID; appointment-to-call mapping is not implemented.
### Internal call reports

Base URL is `http://scheduling-service:8080/internal/appointments`.

| POST | JSON body |
|---|---|
| `/:id/start` | `{"user_a": 1, "user_b": 2, "started_at": "2026-11-20T18:00:01Z"}` |
| `/:id/complete` | `{"ended_at": "2026-11-20T18:07:01Z"}` |

Signaling sends `start` when both students join and `complete` when the call ends.
Scheduling saves the start and calculates the duration on completion.
Retries use the same timestamps.

For an existing `userprofiledb`, apply the [schema upgrade](../UserManagement-Service/database/allow_started_appointment_times.sql) before deploying Scheduling.

## Errors

Most errors have `{ "status": "failed", "message": "..." }`. Missing/invalid
gateway identity instead returns `{ "error": "Verified gateway identity is required" }`.
The gateway can also reject a request before it reaches Scheduling.

| HTTP status | Meaning |
|---|---|
| 400 | Invalid body, numeric partner ID, date, appointment UUID or requested status |
| 401 | Login/verified identity missing or Profile authentication rejected |
| 403 | No previous match, outsider access, or a participant trying an action reserved for the other participant |
| 404 | Appointment or partner not found |
| 409 | Overlap, stale status, invalid transition or confirmation deadline passed |
| 500 | Unexpected backend/database failure |
| 502 | Profile service unreachable or invalid response |
| 503 | Required Profile configuration missing; internal completion can also be disabled |

Display the backend's `message` or `error`. Keep the booking modal open on failure;
do not automatically POST again after an uncertain network result because creation
has no idempotency key. Reload appointments to check whether it was saved first.

## Backend setup

The main Compose starts this service and routes frontend requests through Nginx.
Configure `DATABASE_URL`, `PROFILE_SERVICE_URL`, `NOTIFICATION_SERVICE_URL`
and `APPOINTMENTS_PORT` in the service environment.
On a fresh PostgreSQL volume, User Management's `database/init.sql` creates
`scheduled_sessions` and `notification`, including the `session_id` foreign key
and the unique constraint on `(session_id, userid, type)`. `/health` checks
database access for deployment.
Internal completion additionally requires its service token; ordinary frontend
appointment operations do not use it.
