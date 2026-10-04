# Matchmaking Service

Python/FastAPI prototype for pairing language learners. **The HTTP queue, matching
algorithm and session layer are not connected end-to-end yet.**

## Implemented

- `main.py`: in-memory queue with join timestamps, duplicate protection and listing oldest first.
- `matching.py`: same-language filtering; scoring by level, shared interests and recent partners. Ties favor the longest wait. Supports single matches and batch pairing without reusing users within a batch.
- `sessions.py`: creates UUID sessions after a store confirms an atomic claim; reuses existing active sessions on retries. Only the store interface exists; tests provide an in-memory implementation.

Session response (not currently exposed by an HTTP endpoint):

```json
{"session_id": "550e8400-e29b-41d4-a716-446655440000", "student_ids_": [1, 3]}
```

Signaling will use `session_id` as its room ID. See [SESSION_DESIGN.md](SESSION_DESIGN.md).

## Available endpoints

| Endpoint | Behavior |
|---|---|
| `GET /health` | Returns `{"state":"ok"}`; does not check external services |
| `GET /hello?name=Saad` | Learning/demo greeting |
| `POST /queue/join` | Accepts `{"student_id":1}`; duplicate → 409 |
| `POST /queue/leave` | Same request body; missing user → 404 |
| `GET /queue` | Returns IDs and join times, oldest first |

## Run

From this directory, with Docker installed:

```bash
docker build -t matchmaking-service .
docker run --rm -p 8000:8000 matchmaking-service
```

Open http://localhost:8000/docs to try endpoints.

Tests, from this directory with Python 3.11+:

```bash
python3 -m unittest discover -p 'test_*.py' -v
```

## Still missing

Redis queue/session storage, PostgreSQL profiles/history, authentication, an endpoint
or worker triggering matching, signaling delivery/retries and session cleanup.
The current queue resets on restart, is not shared across workers and has no atomic
concurrency protection. Submitted IDs are not authenticated or checked against the database.
No audio/video or WebSocket implementation is included.
