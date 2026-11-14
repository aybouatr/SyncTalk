# Presence Service

The presence service tracks whether users have active WebSocket connections.
It is a FastAPI application intended to run as an independent Docker service.

## How it works

1. A client connects to `ws://<host>:8000/ws/{user_id}`.
2. The service accepts the connection and registers it for that user.
3. The user is considered online while at least one connection is active.
4. The connection is removed when the client disconnects.
5. Multiple connections for the same user are supported.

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
curl http://127.0.0.1:8000/internal/presence/alice
```

Example response:

```json
{
  "user_id": "alice",
  "online": true
}
```

### WebSocket

```text
ws://127.0.0.1:8000/ws/{user_id}
```

The client can send text messages to keep the connection active. The service
also uses this connection to deliver real-time notifications.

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
  "user_id": "alice",
  "text": "You received a new friend request!",
  "created_at": "2026-11-03T10:30:00Z"
}
```

Response:

```json
{
  "user_id": "alice",
  "sent_count": 2
}
```

`sent_count` is the number of successful server-side WebSocket send
operations. It does not guarantee that a client displayed or read the
notification. If the user is offline, `sent_count` is `0`.

### Manual notification test

Connect as a user from a browser developer console:

```javascript
const ws = new WebSocket("ws://127.0.0.1:8000/ws/alice");

ws.onmessage = (event) => {
  console.log("Notification received:", JSON.parse(event.data));
};
```

Then send a notification:

```bash
curl -X POST http://127.0.0.1:8000/internal/notifications/send \
  -H "Content-Type: application/json" \
  -d '{
    "user_id": "alice",
    "text": "Hello Alice!",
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
- A failed WebSocket send can interrupt delivery to remaining connections.
- Active connections are stored in memory, so the service should run as a
  single process.
- Internal notification endpoints are unauthenticated in this development
  version and must not be publicly exposed without appropriate security
  controls.

In a future architecture, a dedicated Notification Service can receive
notification requests from other backend services and forward them to this
service over internal HTTP. The Presence Service remains responsible for
maintaining WebSocket connections and delivering notifications.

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

Environment variables supplied by Docker or the shell take precedence over
values in `.env`.

## Run with Docker Compose

From this directory:

```bash
docker compose up --build
```

The service is available at `http://127.0.0.1:8000`.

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
