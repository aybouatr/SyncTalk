# Notification and Presence Integration

The `feature/notification-presence-integration` branch brings together two independent FastAPI services so notification delivery can be tested from an HTTP request through to a WebSocket client.

| Service | Directory | Local port | Responsibility |
|---|---|---|---|
| Notification Service | `notification-service/` | `8001` | Validate notification requests and forward them to Presence |
| Presence Service | `presence-service/` | `8000` | Track connected users and deliver notifications over WebSockets |

## How the services work together

```text
Backend service or curl
        |
        | POST http://127.0.0.1:8001/notifications
        v
Notification Service
        |
        | POST http://127.0.0.1:8000/internal/notifications/send
        v
Presence Service
        |
        | JSON over an existing WebSocket connection
        v
Client connected to ws://127.0.0.1:8000/ws/{user_id}
```

1. A client connects to the Presence Service using its user ID. Presence registers the connection in memory.
2. Another backend service sends a notification to the Notification Service.
3. The Notification Service validates the request and forwards all model fields to Presence, including the default `read: false` when omitted.
4. Presence validates the payload and sends it to every active WebSocket connection for that user.
5. Presence returns `user_id` and `sent_count`. The Notification Service returns that result to the original caller.

If the user is offline, `sent_count` is `0`. Notifications are not stored for later delivery. A count of `2` means two WebSocket sends succeeded; it does not mean the user read the notification.

## Notification format

Both services use the same fields:

```json
{
  "user_id": "12",
  "type": "sessionReminder",
  "title": "Session reminder",
  "description": "Your session with Jane starts in 30 minutes.",
  "created_at": "2026-11-10T14:00:00Z",
  "read": false
}
```

| Field | Type | Required | Description |
|---|---|---|---|
| `user_id` | string | Yes | Recipient ID, matching the WebSocket URL |
| `type` | string | Yes | One of the three exact values below |
| `title` | string | Yes | Notification heading |
| `description` | string | Yes | Notification message |
| `created_at` | datetime | Yes | Caller-supplied timestamp, represented as an ISO 8601 string |
| `read` | boolean | No | Defaults to `false` |

Allowed notification types are case-sensitive:

- `partnerWannaSchedulePractice`
- `partnerWannaPracticeNow`
- `sessionReminder`

The current API uses a **string** `user_id` and the key **`created_at`**. Missing required fields or unsupported types produce HTTP `422`. Neither service automatically generates the timestamp or provides an endpoint to mark a notification as read.

## Run both services with Docker Compose

Install Docker with Docker Compose and start the Docker daemon. On Fedora, if Docker is stopped, run:

```bash
sudo systemctl start docker
```

From the repository root, `ft_transcendence/`, run:

```bash
docker compose up --build -d --wait
```

This builds both images, starts Presence, waits for its health check, and then starts Notification. The command waits until both services are healthy. You do not need a local Python environment or `.env` files for this setup.

Stop any locally running service on ports `8000` and `8001` first to avoid port conflicts.

Both containers share the Compose network. Notification uses `PRESENCE_SERVICE_URL=http://presence-service:8000` to reach Presence by its service name. Your browser and terminal use the published localhost ports:

| Endpoint | URL |
|---|---|
| Presence API documentation | http://127.0.0.1:8000/docs |
| Presence health check | http://127.0.0.1:8000/health |
| User 12 WebSocket | ws://127.0.0.1:8000/ws/12 |
| Notification API documentation | http://127.0.0.1:8001/docs |
| Send notification | http://127.0.0.1:8001/notifications |

Check status and view logs:

```bash
docker compose ps
docker compose logs -f
```

Press `Ctrl+C` to stop following logs; the containers keep running. To stop and remove this stack:

```bash
docker compose down
```

After changing application code, run `docker compose up --build -d --wait` again to rebuild the images. Follow the manual test below once both services are healthy.

Run these commands from the repository root to use the shared `compose.yaml`. The Compose files inside each service directory are standalone configurations.

## Alternative: run locally with Python

Use Python with virtual environment support. Run the following from the repository root, `ft_transcendence/`:

```bash
# Create the environment if .venv does not already exist.
python3 -m venv .venv

.venv/bin/python -m pip install \
  -r presence-service/requirements.txt \
  -r notification-service/requirements.txt
```

The commands below run both services directly on your machine. No `.env` file is required for this setup: the Notification Service URL is supplied explicitly when starting it.

### Terminal 1: start Presence

From the repository root:

```bash
.venv/bin/python -m uvicorn app.main:app \
  --app-dir presence-service --host 127.0.0.1 --port 8000
```

### Terminal 2: start Notification

From the repository root:

```bash
PRESENCE_SERVICE_URL=http://127.0.0.1:8000 \
.venv/bin/python -m uvicorn app.main:app \
  --app-dir notification-service --host 127.0.0.1 --port 8001
```

Keep both terminals running. Stop each service with `Ctrl+C` when finished.

If your terminal is already inside a service directory, use these commands instead:

```bash
# From presence-service/
../.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8000
```

```bash
# From notification-service/
PRESENCE_SERVICE_URL=http://127.0.0.1:8000 \
../.venv/bin/python -m uvicorn app.main:app --host 127.0.0.1 --port 8001
```

Each service has its own Python package named `app`, so run them as separate processes with the appropriate app directory.

## Manual end-to-end test

### 1. Connect a client

Open [Presence API documentation](http://127.0.0.1:8000/docs) in a browser, then open developer tools → Console and run:

```javascript
const ws = new WebSocket("ws://127.0.0.1:8000/ws/12");

ws.onopen = () => console.log("Connected as user 12");
ws.onmessage = (event) => console.log("Notification:", JSON.parse(event.data));
ws.onclose = () => console.log("Disconnected");
ws.onerror = (event) => console.error("WebSocket error:", event);
```

Wait for `Connected as user 12`. In a terminal, check presence:

```bash
curl http://127.0.0.1:8000/internal/presence/12
```

Expected response:

```json
{"user_id":"12","online":true}
```

### 2. Send a notification through both services

In a terminal:

```bash
curl -i http://127.0.0.1:8001/notifications \
  -H 'Content-Type: application/json' \
  -d '{
    "user_id": "12",
    "type": "sessionReminder",
    "title": "Session reminder",
    "description": "Your session with Jane starts in 30 minutes.",
    "created_at": "2026-11-10T14:00:00Z"
  }'
```

Expected HTTP status: `200`. Expected response with one connected client:

```json
{"user_id":"12","sent_count":1}
```

The browser console should display the full notification from the format example above, including `"read": false` even though the request omitted it. This verifies delivery through both services.

### 3. Check other behaviors

| Test | Expected result |
|---|---|
| Repeat with each of the other two allowed types | HTTP `200`; notification appears in the browser |
| Set `type` to `"invalid"` | HTTP `422`; no notification delivered |
| Remove `type`, `title`, or `description` individually | HTTP `422` |
| Add `"read": true` to the request | Browser receives `read: true` |
| Connect a second browser tab as user `12`, then resend | Both tabs receive it; `sent_count` is `2` |
| Send to an unconnected user such as `"99"` | HTTP `200`; `sent_count` is `0` |
| Close every connection for user `12` with `ws.close()`, then check presence after disconnection | `online` is `false`; subsequent sends return `sent_count: 0` |

## Troubleshooting

| Symptom | What to check |
|---|---|
| `.venv/bin/python: No such file or directory` | Run the root commands from `ft_transcendence/`. Inside a service directory, use `../.venv/bin/python`. Create the environment if it is missing. |
| `Address already in use` | A process is already using that port. Stop your earlier service instance before starting another. |
| HTTP `422` | Check the response details, required fields, exact notification type, and string `user_id`. |
| `sent_count: 0` | Wait for the WebSocket connection to open and ensure its user ID matches the request. |
| Notification request fails with HTTP `500` | Inspect both terminal logs. Confirm Presence is running and `PRESENCE_SERVICE_URL` points to it. Upstream failures currently have no custom error response. |
| Docker service does not become healthy | Run `docker compose ps` and `docker compose logs` from the repository root to inspect startup errors. |
| Docker cannot connect to `/var/run/docker.sock` | Ensure the Docker daemon is running (`sudo systemctl start docker` on Fedora) and your user has permission to access Docker. |

To isolate a forwarding problem, send the same JSON directly to `http://127.0.0.1:8000/internal/notifications/send`. If direct delivery succeeds but sending through port `8001` fails, check the Notification Service configuration and logs.

## Current scope

- Presence stores connections in memory. Run one Presence process; multiple workers do not share connections.
- There is no notification database, offline queue, retry mechanism, or client acknowledgment.
- A failed WebSocket send can interrupt delivery to remaining connections.
- These development endpoints do not implement authentication; the WebSocket user ID is supplied by the client.
- The root Compose file runs both services on a shared network and publishes ports only on localhost. Inside a container, `127.0.0.1` refers to that container; Notification reaches Presence at `http://presence-service:8000`.

## Service documentation

- [Notification Service](notification-service/README.md)
- [Presence Service](presence-service/README.md)
- [Notification interactive API](http://127.0.0.1:8001/docs)
- [Presence interactive API](http://127.0.0.1:8000/docs)

Use this root README's payload for integration testing; the Presence Service README still contains older `text`-based examples.
