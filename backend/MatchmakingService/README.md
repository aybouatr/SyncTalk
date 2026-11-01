# Matchmaking service

Pairs waiting students by language, level and interests. Recent partners receive
a score penalty; ties favor the longest wait, then the lowest student ID.

```text
HTTP request → main.py → MatchmakingService → matching.py
                              ↕
                           store.py
```

- `main.py`: validates HTTP requests and returns responses.
- `matching.py`: chooses compatible partners.
- `sessions.py`: creates UUID sessions and reuses active sessions on retries.
- `store.py`: keeps the queue and sessions in memory; reserves both participants atomically.

## Run

From this directory:

```sh
docker build -t matchmaking-service .
docker run --rm -p 8001:8000 matchmaking-service
```

API docs: http://localhost:8001/docs

The repository's Compose file still uses an nginx placeholder for `matching-service`.
The commands above run this service directly.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/matches` | Join the queue and try to find a partner |
| GET | `/matches/{student_id}` | Read waiting or matched status |
| DELETE | `/matches/{student_id}` | Cancel a pending match |
| GET | `/sessions/{session_id}` | Read a session |
| POST | `/sessions/{session_id}/end` | End a session; body: `{"student_id":1}` |
| GET | `/health` | Check that the process is running |

POST `/matches` accepts a profile supplied by the calling service:

```json
{"student_id":1,"target_language":"English","level_rank":2,"interests":["music"],"recent_partner_ids":[]}
```

It returns `{"status":"waiting"}` until a compatible partner joins. Both users can
then retrieve `{"status":"matched","session_id":"UUID","student_ids_":[1,2]}`.
Pair order is not significant. Signaling can use the session ID as its room ID.

Repeated requests preserve the queue timestamp or reuse the active session.
Cancel before changing a waiting profile. Ending a session releases both users;
joining another match requires a new request. GET requests only read status.

Missing entries return 404, conflicting operations return 409, and invalid
profiles return 422. Ending a session with a nonparticipant's ID returns 403.

## Limits

Use one worker and one replica: state is in memory and disappears on restart.
Profiles and IDs are supplied by the caller; this prototype has no authentication,
profile-service lookup, Redis, persistent match history or automatic session expiry.
Ending a session does not update recent-partner history. WebRTC and signaling are separate services.
