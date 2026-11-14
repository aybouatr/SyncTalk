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
- `signaling.py`: sends each match to the signaling service.

## Run

From this directory:

```sh
docker build -t matchmaking-service .
docker run --rm -p 8001:8000 matchmaking-service
```

API docs: http://localhost:8001/docs

The repository's main Compose file also builds and runs this service.

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/matches` | Join the queue and try to find a partner |
| GET | `/matches/{student_id}` | Read waiting, pending or matched status |
| DELETE | `/matches/{student_id}` | Cancel a waiting queue entry |
| GET | `/sessions/{session_id}` | Read a session |
| POST | `/sessions/{session_id}/end` | End a session; body: `{"student_id":1}` |
| GET | `/health` | Check that the process is running |

POST `/matches` accepts a profile supplied by the calling service:

```json
{"student_id":1,"target_language":"English","level_rank":2,"interests":["music"],"recent_partner_ids":[]}
```

It returns `{"status":"waiting"}` until a compatible partner joins, then
`{"status":"matched"}`. Clients never receive the session or student IDs over HTTP.

When POST `/matches` finds or reuses a match, the service posts
`{"session_id":"UUID","student_ids_":[1,2]}` to
`$SIGNALING_URL/internal/match-created` (default `http://signaling:8080`).
Signaling uses the session ID as the room ID and sends it to both users in its
`match-found` event. Pair order is not significant.

If Signaling rejects the match with 409 (a participant is offline), POST `/matches`
returns 409 and releases both participants. Both must submit a new match request
once connected; neither is automatically requeued.

For connection errors, timeouts or other upstream failures, POST `/matches` returns
503. The reserved session reports `{"status":"pending"}` on GET. Retry POST with
the same student profile to deliver the same session UUID; do not create a second
pair while delivery is uncertain. After acknowledgement, status becomes `matched`
and repeated POSTs no longer notify Signaling. Concurrent notifications for the
same session are serialized.

Retries after a lost acknowledgement may emit `match-found` more than once for the
same room: Signaling and its clients still need to tolerate that. Pending sessions
have no automatic expiry or retry worker yet. This change is limited to Matchmaking;
the frontend must await its Signaling connection and handle `pending` status.

Repeated requests preserve the queue timestamp or reuse the active session.
Cancel before changing a waiting profile. Ending a session releases both users;
joining another match requires a new request. GET requests only read status.

Missing entries return 404, conflicting operations return 409, invalid
profiles return 422, and signaling failures return 503. Ending a session with a nonparticipant's ID returns 403.

## Limits

Use one worker and one replica: state is in memory and disappears on restart.
Profiles and IDs are supplied by the caller; this prototype has no authentication,
profile-service lookup, Redis, persistent match history or automatic session expiry.
Ending a session does not update recent-partner history. WebRTC and signaling are separate services.

## Regression checks

With the service dependencies installed: `python -m unittest discover -s tests -v`.
