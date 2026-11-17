# Presence Service

The presence service tracks whether users have active WebSocket connections.
It is a FastAPI application intended to run as an independent Docker service.

## How it works

1. The gateway authenticates the client and forwards its connection to `/ws/{user_id}`.
2. The service registers the connection. When it is the user's first connection,
   it sends an online event to their connected partners.
3. The user stays online while at least one connection is active. Opening another
   tab does not send another online event.
4. When the last connection closes, the service sends an offline event to their
   connected partners. Closing one of several tabs does not send an offline event.
5. Each partner receives the event on all of their active connections.

For each transition, the service fetches partner IDs from UserManagement:

```http
GET http://user-profile-service:8080/internal/partners/{user_id}/ids
```

`USER_MANAGEMENT_SERVICE_URL` configures the base URL. The request has a five-second
timeout. IDs are numeric student/profile IDs, matching the gateway's verified
`X-User-Id`. Both sides of a partner relationship are included by UserManagement.
Lookup failures are logged. Before sending to each partner, the service checks
that the user's current state still matches the event.

Presence is stored in memory, so it is local to the running container. Restarting
the service clears all connected users.

## Endpoints

### Health check

```http
GET /health
```

Example response:

```json
{
  "status": "healthy",
  "service": "presence-service"
}
```

### User presence

```http
GET /internal/presence/{user_id}
```

Example:

```bash
curl http://127.0.0.1:8000/internal/presence/7
```

Example response:

```json
{
  "user_id": "7",
  "online": true
}
```

### WebSocket

```text
ws://127.0.0.1:8000/ws/{user_id}
```

The client can send text messages to keep the connection active. The service
also uses this connection to deliver real-time notifications.

The frontend connects through the authenticated gateway at
`/ws/presence?token=<accessToken>` using `ws://` for HTTP or `wss://` for HTTPS.
The gateway derives the user ID from the token. The direct `/ws/{user_id}` route
is for internal access or local development.

## Frontend: presence events versus normal notifications

Both kinds of message arrive on the same WebSocket. Inspect `type` first:

| Message | `type` | `is_online` | Frontend action |
|---|---|---|---|
| Partner connected | `presence:update` | `true` | Mark that partner online |
| Partner disconnected | `presence:update` | `false` | Mark that partner offline |
| Normal notification | One of the types below | Not present | Use the existing notification handler |

Online event:

```json
{
  "type": "presence:update",
  "user_id": 7,
  "is_online": true
}
```

Offline event:

```json
{
  "type": "presence:update",
  "user_id": 7,
  "is_online": false
}
```

For presence events, `user_id` identifies the **partner whose status changed**.
For normal notifications, `user_id` identifies the **notification recipient**.
Normal notification types are `partnerWannaSchedulePractice`,
`partnerWannaPracticeNow`, `sessionReminder`, `CallAccepted`, and `CallDeclined`.
Their payloads contain `title`, `description`, `created_at`, and `read`.

Do not use `if (message.is_online)` to identify presence messages: an offline
event has a valid `false` value. Check `message.type === 'presence:update'`, then
use the boolean to update the status. Presence events should not increment the
notification badge or be added to the notification list.

### Integrating with the existing frontend

These are frontend integration instructions; the frontend has not been changed.

In `frontend/src/services/presenceSocket.ts`, extend the message types used by
`Listener` and `handleSocketMessage`:

```typescript
type PresenceUpdate = {
  type: 'presence:update';
  user_id: number;
  is_online: boolean;
};

// Normal notifications currently arrive with a string user_id from presence.
type NotificationMessage = Omit<AppNotification, 'user_id'> & {
  user_id: string | number;
};
type SocketMessage = PresenceUpdate | NotificationMessage;
type Listener = (message: SocketMessage) => void;
```

The existing router already sends colon-prefixed types such as `presence:update`
to the `presence` channel. For clarity, handle this exact type at the start of
`getChannelForMessage`, before the existing notification checks:

```typescript
if (msg?.type === 'presence:update') {
  return 'presence';
}
```

Keep `user_id` in the event payload. The existing router treats a `userId` field
as a normal notification. Existing notification listeners should narrow the
union before handling a normal notification and normalize `user_id` if needed.

Register one `subscribe('presence', ...)` listener in the authenticated app,
before opening the socket. Update all relevant React Query caches so every
partner card reflects the change. For example, using the app's `queryClient`
and `partnerDTO` type:

```typescript
useEffect(() => {
  if (!accessToken) return;

  return subscribe('presence', (message) => {
    if (message.type !== 'presence:update') return;

    const updatePartner = (partner: partnerDTO): partnerDTO =>
      String(partner.userId) === String(message.user_id)
        ? { ...partner, is_online: message.is_online }
        : partner;

    for (const key of ['recentPartners', 'partners']) {
      queryClient.setQueriesData<partnerDTO[]>(
        { queryKey: [key] },
        (partners) => partners?.map(updatePartner),
      );
    }

    queryClient.setQueriesData<partnerDTO>(
      { queryKey: ['partner'] },
      (partner) => partner ? updatePartner(partner) : partner,
    );
  });
}, [accessToken]);
```

The returned unsubscribe function cleans up the listener. Fetch partner data
initially and refresh these queries after every WebSocket reconnect: presence
events are not stored or replayed, so clients can miss changes while disconnected.
The HTTP presence endpoint uses `online`; WebSocket events and partner DTOs use
`is_online`.

## Real-Time Notification Delivery

Other backend services can send a notification to a specific user through the
internal HTTP endpoint. If the user has active WebSocket connections, the
notification is sent to all of them.

The service stores active connections in the in-memory `PresenceManager`. No
database, Redis, or message broker is required.

### Send a notification

```http
POST /internal/notifications/send
Content-Type: application/json
```

Request body:

```json
{
  "user_id": "7",
  "type": "sessionReminder",
  "title": "Practice reminder",
  "description": "Your practice session starts soon.",
  "created_at": "2026-11-03T10:30:00Z",
  "read": false
}
```

Response:

```json
{
  "user_id": "7",
  "sent_count": 2
}
```

`sent_count` is the number of successful server-side WebSocket send
operations. It does not guarantee that a client displayed or read the
notification. If the user is offline, `sent_count` is `0`.

### Manual notification test

Connect as a user from a browser developer console:

```javascript
const ws = new WebSocket("ws://127.0.0.1:8000/ws/7");

ws.onmessage = (event) => {
  console.log("Notification received:", JSON.parse(event.data));
};
```

Then send a notification:

```bash
curl -X POST http://127.0.0.1:8000/internal/notifications/send \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "7",
    "type": "sessionReminder",
    "title": "Practice reminder",
    "description": "Your practice session starts soon.",
    "created_at": "2026-11-03T10:30:00Z"
  }'
```

The browser console should display the received notification. Opening
multiple WebSocket connections with the same user ID verifies that all active
connections receive the notification.

### Notification limitations

- Notifications are delivered only to currently connected users.
- Offline notifications are not stored or retried.
- Delivery is best-effort and has no client acknowledgment.
- Presence updates are also best-effort: failed partner lookups or sends are not
  retried, and events have no sequence number or guaranteed ordering across rapid
  reconnects. Refetch partner status after reconnecting.
- Offline transitions occur when the server detects a closed connection; an
  abrupt network loss may take time to detect.
- Failed WebSocket sends are logged; delivery continues to remaining connections.
- Active connections are stored in memory, so the service should run as a
  single process.
- Internal notification endpoints are unauthenticated in this development
  version and must not be publicly exposed without appropriate security
  controls.

The Notification Service forwards normal notifications through the internal
HTTP endpoint. Presence updates are generated directly by this service using
`notify_partners_presence(user_id, is_online)`, and do not go through
`POST /internal/notifications/send`.

## Configuration

Copy the example environment file for local development:

```bash
cp .env.example .env
```

Available settings:

| Variable | Default | Description |
|---|---:|---|
| `SERVICE_NAME` | `presence-service` | Application service name |
| `HOST` | `0.0.0.0` | Configured service host |
| `PORT` | `8000` | Configured service port |
| `WS_PING_INTERVAL` | `20` | WebSocket ping interval setting |
| `WS_PING_TIMEOUT` | `20` | WebSocket ping timeout setting |
| `USER_MANAGEMENT_SERVICE_URL` | `http://user-profile-service:8080` | Base URL for fetching partner IDs |

Environment variables supplied by Docker or the shell take precedence over
values in `.env`.

## Run with Docker Compose

From this directory:

```bash
docker compose up --build
```

The service is available at `http://127.0.0.1:8000`.

The standalone Compose file starts only presence. Partner updates also require
UserManagement to be reachable at `USER_MANAGEMENT_SERVICE_URL`. The default
hostname is intended for the shared backend Docker network; for local processes,
configure the URL for your running UserManagement instance.

Stop it with:

```bash
docker compose down
```

The real `.env` file is used by Compose but is excluded from the Docker image.
Only `.env.example` should be committed.

## Run locally

From this directory:

```bash
python3 -m pip install -r requirements.txt
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

Interactive API documentation is available at:

```text
http://127.0.0.1:8000/docs
```
